const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../db');

const generateAccessToken = (user) => {
  return jwt.sign({ id: user.id, email: user.email }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
};

const generateRefreshToken = () => {
  return crypto.randomBytes(40).toString('hex');
};

const register = async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ message: 'Email, password, and name are required' });
  }

  try {
    const { rows: existingUsers } = await db.query('SELECT id FROM Users WHERE email = $1', [email]);
    if (existingUsers.length > 0) {
      return res.status(409).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await db.query(
      'INSERT INTO Users (email, password_hash, name) VALUES ($1, $2, $3) RETURNING id',
      [email, hashedPassword, name]
    );

    res.status(201).json({ message: 'User registered successfully', userId: result.rows[0].id });
  } catch (error) {
    console.error('Registration error:', error);
    if (error.code === '42P01') { // PostgreSQL undefined_table
      return res.status(500).json({ message: 'Database Error: Users table not found. Please run init-db.js' });
    }
    if (error.code === 'ECONNREFUSED' || error.message.includes('connection') || error.message.includes('SSL')) {
      return res.status(500).json({ message: `Database Connection Error: ${error.message}` });
    }
    res.status(500).json({ message: 'Internal server error during registration' });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const { rows: users } = await db.query('SELECT * FROM Users WHERE email = $1', [email]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = users[0];
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    
    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();
    
    // Calculate expiration (30 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);
    
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

    await db.query(
      'INSERT INTO RefreshTokens (token_hash, user_id, expires_at) VALUES ($1, $2, $3)',
      [tokenHash, user.id, expiresAt]
    );

    // Set HTTP-only cookie for refresh token
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });

    res.json({ accessToken, user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    console.error('Login error:', error);
    if (error.code === '42P01') {
      return res.status(500).json({ message: 'Database Error: Users table not found' });
    }
    res.status(500).json({ message: 'Internal server error during login' });
  }
};

const refresh = async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  
  if (!refreshToken) {
    return res.status(401).json({ message: 'Refresh token required' });
  }

  try {
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const { rows: tokens } = await db.query(
      'SELECT * FROM RefreshTokens WHERE token_hash = $1 AND revoked = FALSE AND expires_at > NOW()',
      [tokenHash]
    );

    if (tokens.length === 0) {
      return res.status(403).json({ message: 'Invalid or expired refresh token' });
    }

    const userId = tokens[0].user_id;
    const { rows: users } = await db.query('SELECT id, email, name FROM Users WHERE id = $1', [userId]);
    
    if (users.length === 0) {
      return res.status(403).json({ message: 'User not found' });
    }

    const accessToken = generateAccessToken(users[0]);
    res.json({ accessToken });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const logout = async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  
  if (refreshToken) {
    try {
      const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
      await db.query('UPDATE RefreshTokens SET revoked = TRUE WHERE token_hash = $1', [tokenHash]);
    } catch (error) {
      console.error('Logout db error:', error);
    }
  }

  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out successfully' });
};

module.exports = { register, login, refresh, logout };
