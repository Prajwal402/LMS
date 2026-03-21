'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Plus, Send, Menu, X, Bot, Loader2, Copy, RefreshCw, PanelLeftClose, PanelLeft, Sparkles, Lightbulb, User } from 'lucide-react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

interface Session {
  id: number;
  title: string;
  created_at: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatGPTBotProps {
  courseId?: string;
  lectureId?: string;
  mode?: 'drawer' | 'page';
}

export default function ChatGPTBot({ courseId, lectureId, mode = 'drawer' }: ChatGPTBotProps) {
  const { user, loading } = useAuth();
  
  const [isOpen, setIsOpen] = useState(mode === 'page');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<number | null>(null);
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isFetchingHistory, setIsFetchingHistory] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isStreaming]);

  // Fetch sessions on open
  useEffect(() => {
    if (isOpen) {
      loadSessions();
    }
  }, [isOpen]);

  // Fetch messages when session changes
  useEffect(() => {
    if (currentSessionId) {
      loadMessagesForSession(currentSessionId);
    } else {
      setMessages([{
        id: 'welcome',
        role: 'assistant',
        content: 'Hi! I am your AI learning assistant. How can I help you today?'
      }]);
    }
  }, [currentSessionId]);

  const loadSessions = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/chat/sessions', { withCredentials: true });
      setSessions(data);
    } catch (e) {
      console.error('Failed to load sessions', e);
    }
  };

  const loadMessagesForSession = async (sessionId: number) => {
    setIsFetchingHistory(true);
    try {
      const { data } = await axios.get(`http://localhost:5000/api/chat/sessions/${sessionId}/messages`, { withCredentials: true });
      const formattedMessages = data.map((m: any) => ({
        id: m.id.toString(),
        role: m.role,
        content: m.content
      }));
      setMessages(formattedMessages);
    } catch (e) {
      console.error('Failed to load messages', e);
    } finally {
      setIsFetchingHistory(false);
    }
  };

  const createNewSession = () => {
    setCurrentSessionId(null);
  };

  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    autoResizeTextarea();
  };

  const handleSend = async (textToSend: string = input, isRetry = false) => {
    if (!textToSend.trim() && !isRetry) return;
    
    // If it's a retry, we pop the last assistant message or just re-send the last user message.
    let userMessageContent = textToSend.trim();
    if (isRetry) {
      // Find last user message
      const lastUser = [...messages].reverse().find(m => m.role === 'user');
      if (lastUser) userMessageContent = lastUser.content;
      else return; // Nothing to retry
    } else {
      const userMessage: Message = { id: `u-${Date.now()}`, role: 'user', content: userMessageContent };
      setMessages(prev => [...prev, userMessage]);
      setInput('');
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    }

    setIsStreaming(true);
    
    // Create assistant placeholder
    const assistantMessageId = `a-${Date.now()}`;
    setMessages(prev => [...prev, { id: assistantMessageId, role: 'assistant', content: '' }]);

    try {
      const response = await fetch('http://localhost:5000/api/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          message: userMessageContent,
          courseId,
          lectureId,
          sessionId: currentSessionId
        })
      });

      if (!response.body) throw new Error('No response body');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        const chunkValue = decoder.decode(value);
        
        // SSE messages are separated by \n\n
        const lines = chunkValue.split('\n\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.substring(6);
            try {
              const data = JSON.parse(dataStr);
              if (data.type === 'session' && data.sessionId) {
                // If backend created a new session, update state
                if (!currentSessionId) {
                  setCurrentSessionId(data.sessionId);
                  loadSessions(); // refresh sidebar
                }
              } else if (data.type === 'chunk') {
                setMessages(prev => prev.map(msg => 
                  msg.id === assistantMessageId 
                    ? { ...msg, content: msg.content + data.text }
                    : msg
                ));
              } else if (data.type === 'error') {
                setMessages(prev => prev.map(msg => 
                  msg.id === assistantMessageId 
                    ? { ...msg, content: msg.content + `\n\n**Error:** ${data.text}` }
                    : msg
                ));
              }
            } catch (err) {
              // ignore parse errors for partial chunks
            }
          }
        }
      }
    } catch (error) {
      console.error('Stream error:', error);
      setMessages(prev => prev.map(msg => 
        msg.id === assistantMessageId 
          ? { ...msg, content: msg.content + '\n\n*Connection failed. Please try again.*' }
          : msg
      ));
    } finally {
      setIsStreaming(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming) handleSend();
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (loading) return null;

  if (!user) {
    if (!isOpen && mode === 'drawer') {
      return (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 p-4 bg-indigo-600 text-white rounded-full shadow-2xl hover:bg-indigo-700 transition-transform transform hover:scale-105 z-50 flex items-center justify-center border-2 border-white/20"
        >
          <Sparkles size={24} className="mr-2 animate-pulse" /> AI Assistant
        </button>
      );
    }
    
    if (mode === 'page') {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gray-50 dark:bg-gray-900 h-[calc(100vh-64px)] w-full text-center">
          <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-6">
            <Bot size={32} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <h2 className="text-3xl font-bold mb-4 text-gray-800 dark:text-gray-100">AI Copilot</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md">Sign in to get personalized help, course summaries, and instant answers from your smart learning assistant.</p>
          <Link href="/login" className="px-8 py-3 bg-indigo-600 text-white text-lg font-medium rounded-xl hover:bg-indigo-700 transition">Log In to Continue</Link>
        </div>
      );
    }

    return (
      <div className="fixed inset-y-0 right-0 w-full sm:w-[500px] bg-white dark:bg-gray-900 shadow-2xl z-50 flex flex-col border-l border-gray-200 dark:border-gray-800 transition-all duration-300">
        <div className="h-14 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md z-10">
          <div className="font-semibold text-gray-800 dark:text-gray-200 flex items-center">
            <Sparkles size={16} className="text-indigo-500 mr-2" /> AI Assistant
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-1.5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center w-full">
          <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-6">
            <Bot size={32} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <h2 className="text-3xl font-bold mb-4 text-gray-800 dark:text-gray-100">AI Copilot</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-xs mx-auto">Sign in to get personalized help, course summaries, and instant answers from your smart learning assistant.</p>
          <Link href="/login" className="px-8 py-3 bg-indigo-600 text-white text-lg font-medium rounded-xl hover:bg-indigo-700 transition">Log In to Continue</Link>
        </div>
      </div>
    );
  }

  if (!isOpen && mode === 'drawer') {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 p-4 bg-indigo-600 text-white rounded-full shadow-2xl hover:bg-indigo-700 transition-transform transform hover:scale-105 z-50 flex items-center justify-center border-2 border-white/20"
      >
        <Sparkles size={24} className="mr-2 animate-pulse" /> AI Assistant
      </button>
    );
  }

  const containerClasses = mode === 'drawer'
    ? "fixed inset-y-0 right-0 w-full sm:w-[500px] md:w-[700px] lg:w-[900px] max-w-full bg-white dark:bg-gray-900 shadow-2xl z-50 flex flex-col sm:flex-row border-l border-gray-200 dark:border-gray-800 transition-all duration-300"
    : "flex-1 flex flex-col sm:flex-row w-full h-[calc(100vh-64px)] bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 transition-all duration-300";

  return (
    <div className={containerClasses}>
      
      {/* Sidebar (Chat History) */}
      <div className={`${sidebarOpen ? 'w-full sm:w-64' : 'w-0'} flex-shrink-0 bg-gray-50 dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 flex flex-col transition-all duration-300 overflow-hidden`}>
        <div className="p-4 flex items-center justify-between">
          <button 
            onClick={createNewSession}
            className="flex-1 flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg transition-colors font-medium text-sm"
          >
            <Plus size={16} /> <span>New Chat</span>
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto px-2 space-y-1">
          <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 px-2 py-2 uppercase tracking-wider">Previous Chats</div>
          {sessions.length === 0 ? (
            <div className="px-4 py-3 text-sm text-gray-400">No previous chats.</div>
          ) : (
            sessions.map(s => (
              <button
                key={s.id}
                onClick={() => setCurrentSessionId(s.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm truncate flex items-center space-x-2 transition-colors 
                  ${currentSessionId === s.id ? 'bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white font-medium' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800/50'}`}
              >
                <MessageSquare size={16} className="text-gray-400 flex-shrink-0" />
                <span className="truncate">{s.title || 'Chat Session'}</span>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col w-full bg-white dark:bg-gray-900 overflow-hidden relative">
        {/* Header */}
        <div className="h-14 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md z-10">
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              title="Toggle Sidebar"
            >
              {sidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeft size={20} />}
            </button>
            <div className="font-semibold text-gray-800 dark:text-gray-200 flex items-center">
              <Sparkles size={16} className="text-indigo-500 mr-2" />
              LMS Copilot <span className="text-xs font-normal text-gray-500 ml-2 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">GPT-3.5</span>
            </div>
          </div>
          {mode === 'drawer' && (
            <button 
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto w-full">
          {isFetchingHistory ? (
             <div className="flex-1 flex items-center justify-center h-full">
               <Loader2 className="animate-spin text-indigo-500 h-8 w-8" />
             </div>
          ) : messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center h-full max-w-lg mx-auto">
              <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-6">
                <Bot size={32} className="text-indigo-600 dark:text-indigo-400" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">How can I help you learn?</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-8">
                Ask me about this course, request summaries, or ask for examples.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                <button onClick={() => handleSend("Summarize the current lecture.")} className="p-3 border border-gray-200 dark:border-gray-800 rounded-xl text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                  <div className="font-medium text-gray-700 dark:text-gray-200 text-sm">Summarize lecture</div>
                  <div className="text-xs text-gray-500 mt-1">Get the key takeaways</div>
                </button>
                <button onClick={() => handleSend("Explain this topic like I'm 5.")} className="p-3 border border-gray-200 dark:border-gray-800 rounded-xl text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                  <div className="font-medium text-gray-700 dark:text-gray-200 text-sm">Explain simply</div>
                  <div className="text-xs text-gray-500 mt-1">Break down hard concepts</div>
                </button>
              </div>
            </div>
          ) : (
            <div className="pb-32 w-full">
              {messages.map((msg, index) => (
                <div 
                  key={msg.id || index} 
                  className={`py-6 w-full ${msg.role === 'assistant' ? 'bg-gray-50 dark:bg-gray-800/30' : 'bg-white dark:bg-gray-900'}`}
                >
                  <div className="max-w-3xl mx-auto px-4 sm:px-6 flex space-x-4 sm:space-x-6">
                    {/* Avatar */}
                    <div className="flex-shrink-0 mt-1">
                      {msg.role === 'assistant' ? (
                        <div className="w-8 h-8 rounded-sm bg-indigo-600 overflow-hidden flex items-center justify-center shadow-sm">
                          <Bot size={20} className="text-white" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-sm bg-gray-200 dark:bg-gray-700 flex items-center justify-center shadow-sm">
                          <User size={20} className="text-gray-600 dark:text-gray-300" />
                        </div>
                      )}
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 w-full overflow-hidden">
                      <div className="font-semibold text-gray-800 dark:text-gray-200 mb-1">
                        {msg.role === 'assistant' ? 'LMS Copilot' : 'You'}
                      </div>
                      
                      <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none prose-pre:bg-gray-800 prose-pre:border prose-pre:border-gray-700 break-words w-full">
                        {msg.content ? (
                           msg.role === 'assistant' ? (
                             <ReactMarkdown remarkPlugins={[remarkGfm]}>
                               {msg.content}
                             </ReactMarkdown>
                           ) : (
                             <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                           )
                        ) : (
                          <Loader2 size={16} className="animate-spin text-indigo-500 mt-2" />
                        )}
                      </div>

                      {/* Action Buttons */}
                      {msg.role === 'assistant' && msg.content && !isStreaming && index === messages.length - 1 && (
                        <div className="flex items-center space-x-2 mt-4">
                          <button 
                            onClick={() => copyToClipboard(msg.content)}
                            className="p-1.5 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 rounded-md transition"
                            title="Copy"
                          >
                            <Copy size={16} />
                          </button>
                          <button 
                            onClick={() => handleSend('', true)}
                            className="p-1.5 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 rounded-md transition"
                            title="Regenerate response"
                          >
                            <RefreshCw size={16} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} className="h-4" />
            </div>
          )}
        </div>

        {/* Input Area Fixed */}
        <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-white via-white to-transparent dark:from-gray-900 dark:via-gray-900 pt-6 pb-4 px-4 sm:px-6 z-20">
          <div className="max-w-3xl mx-auto relative">
            <div className="relative shadow-lg border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 flex items-end">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={handleInput}
                onKeyDown={handleKeyPress}
                placeholder="Message LMS Copilot..."
                className="w-full max-h-[150px] min-h-[52px] py-3.5 pl-4 pr-12 text-gray-900 dark:text-gray-100 bg-transparent border-none rounded-xl focus:outline-none focus:ring-0 resize-none text-[15px]"
                rows={1}
              />
              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || isStreaming}
                className="absolute right-2 bottom-2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isStreaming ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
              </button>
            </div>
            <div className="text-center mt-2 text-xs text-gray-400 dark:text-gray-500">
              LMS Copilot can make mistakes. Consider verifying important information.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
