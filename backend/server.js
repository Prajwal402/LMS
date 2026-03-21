const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const lectureRoutes = require('./routes/lectureRoutes');
const progressRoutes = require('./routes/progressRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');
const chatRoutes = require('./routes/chatRoutes');
const fs = require('fs');
const path = require('path');
const db = require('./db');

const app = express();

// Auto-initialize database
async function autoInitDB() {
  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      const sql = fs.readFileSync(schemaPath, 'utf8');
      console.log('Running auto-initialization of database...');
      await db.query(sql);
      console.log('Database check/initialization complete.');
    }
  } catch (err) {
    console.error('Database auto-init warning (non-fatal):', err.message);
  }
}

autoInitDB();

app.use(helmet());

// CORS configuration - be robust with trailing slashes and whitespace
const rawOrigin = process.env.ALLOWED_ORIGIN || 'http://localhost:3000';
const allowedOrigin = rawOrigin.trim().replace(/\/$/, '');

app.use(cors({ 
  origin: [allowedOrigin, 'http://localhost:3000'],
  credentials: true 
}));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/lectures', lectureRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/chat', chatRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'LMS Backend is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
