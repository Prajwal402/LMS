const db = require('../db');
const { OpenAI } = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'fake_key',
});

// Create a new chat session
const createSession = async (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const { rows } = await db.query(
      `INSERT INTO ChatSessions (user_id, title) VALUES ($1, $2) RETURNING *`,
      [userId, 'New Chat']
    );
    res.json(rows[0]);
  } catch (error) {
    console.error('Error creating session:', error);
    res.status(500).json({ message: 'Failed to create chat session' });
  }
};

// Get all chat sessions for user
const getSessions = async (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const { rows } = await db.query(
      `SELECT id, title, created_at FROM ChatSessions WHERE user_id = $1 ORDER BY updated_at DESC`,
      [userId]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({ message: 'Failed to fetch sessions' });
  }
};

// Get messages for a session
const getSessionMessages = async (req, res) => {
  const userId = req.user?.id;
  const { sessionId } = req.params;
  if (!userId) return res.status(401).json({ message: 'Unauthorized' });

  try {
    // Basic auth check: does this session belong to user?
    const { rows: sessions } = await db.query(
      `SELECT id FROM ChatSessions WHERE id = $1 AND user_id = $2`,
      [sessionId, userId]
    );
    if (sessions.length === 0) {
      return res.status(404).json({ message: 'Session not found' });
    }

    const { rows: messages } = await db.query(
      `SELECT id, role, content, created_at FROM ChatMessages WHERE session_id = $1 ORDER BY created_at ASC`,
      [sessionId]
    );
    res.json(messages);
  } catch (error) {
    console.error('Error fetching session messages:', error);
    res.status(500).json({ message: 'Failed to fetch messages' });
  }
};

// Stream answer using SSE
const streamChatResponse = async (req, res) => {
  const userId = req.user?.id;
  const { sessionId: rawSessionId, message, courseId, lectureId } = req.body;

  if (!userId || !message) {
    return res.status(400).json({ message: 'User and Message are required' });
  }

  try {
    let sessionId = rawSessionId;
    
    // Auto-create session if none provided
    if (!sessionId) {
      const { rows } = await db.query(
        `INSERT INTO ChatSessions (user_id, title) VALUES ($1, $2) RETURNING id`,
        [userId, message.substring(0, 50)]
      );
      sessionId = rows[0].id;
    }

    // Security check
    const { rows: sessions } = await db.query(
      `SELECT id FROM ChatSessions WHERE id = $1 AND user_id = $2`,
      [sessionId, userId]
    );
    if (sessions.length === 0) {
      return res.status(403).json({ message: 'Invalid session' });
    }

    // Save User Message immediately
    await db.query(
      `INSERT INTO ChatMessages (session_id, role, content, course_id, lecture_id) VALUES ($1, $2, $3, $4, $5)`,
      [sessionId, 'user', message, courseId || null, lectureId || null]
    );
    await db.query(`UPDATE ChatSessions SET updated_at = CURRENT_TIMESTAMP WHERE id = $1`, [sessionId]);

    // Construct Context
    let contextStr = '';
    if (courseId) {
      const { rows } = await db.query('SELECT title, description FROM Courses WHERE id = $1', [courseId]);
      if (rows.length > 0) contextStr += `Course: ${rows[0].title}\nDescription: ${rows[0].description || 'N/A'}\n`;
    }
    if (lectureId) {
      const { rows } = await db.query('SELECT title, description FROM Lectures WHERE id = $1', [lectureId]);
      if (rows.length > 0) contextStr += `Lecture: ${rows[0].title}\nDescription: ${rows[0].description || 'N/A'}\n`;
    }

    const systemPromptText = `You are a ChatGPT-style AI assistant integrated inside a Learning Management System. 
Help the student professionally, provide structured markdown with code blocks and lists if applicable.
Current learning context (if relevant to their question):
${contextStr}`;

    // Load up to last 10 messages for context
    const { rows: historyMsgs } = await db.query(
      `SELECT role, content FROM ChatMessages WHERE session_id = $1 ORDER BY created_at DESC LIMIT 10`,
      [sessionId]
    );
    // Reverse to chronological
    historyMsgs.reverse(); 

    // Setup SSE Headers
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    });
    
    // We pass the sessionId to the client so the frontend knows what session was auto-created or used
    res.write(`data: {"type": "session", "sessionId": ${sessionId}}\n\n`);

    const llmMessages = [
      { role: 'system', content: systemPromptText },
      ...historyMsgs.map(m => ({ role: m.role, content: String(m.content) }))
    ];

    try {
      const stream = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: llmMessages,
        stream: true,
      });

      let fullResponse = '';

      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || '';
        if (text) {
          fullResponse += text;
          // Send raw text chunk safely back to client
          res.write(`data: {"type": "chunk", "text": ${JSON.stringify(text)}}\n\n`);
        }
      }

      // Save AI Response
      await db.query(
        `INSERT INTO ChatMessages (session_id, role, content, course_id, lecture_id) VALUES ($1, $2, $3, $4, $5)`,
        [sessionId, 'assistant', fullResponse, courseId || null, lectureId || null]
      );
      
      res.write(`data: {"type": "done"}\n\n`);
      res.end();
      
    } catch (openaiErr) {
      console.error('OpenAI stream error:', openaiErr);
      if (openaiErr.status === 401) {
        res.write(`data: {"type": "error", "text": "OpenAI API Key is missing or invalid."}\n\n`);
      } else {
        res.write(`data: {"type": "error", "text": "AI stream failed."}\n\n`);
      }
      res.end();
    }

  } catch (error) {
    console.error('Chat error:', error);
    if (!res.headersSent) {
      res.status(500).json({ message: 'Internal server error processing chat' });
    } else {
      res.write(`data: {"type": "error", "text": "Server error."}\n\n`);
      res.end();
    }
  }
};

const generateChatResponse = async (req, res) => {
   res.status(400).json({ message: 'Use the /stream endpoint for ChatGPT style interaction.' });
};

const getChatHistory = async (req, res) => {
   res.status(400).json({ message: 'ChatMessages table was refactored. Use /sessions API.' });
};

module.exports = {
  createSession,
  getSessions,
  getSessionMessages,
  streamChatResponse,
  generateChatResponse,
  getChatHistory
};
