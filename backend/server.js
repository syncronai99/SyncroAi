const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const express = require('express');
const session = require('express-session');

const config = require('./config');
const connectDB = require('./config/db');
const seedDatabase = require('./seed');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Trust reverse proxies (Render, Railway, Heroku, nginx, etc.)
app.set('trust proxy', 1);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads/projects', express.static(config.uploadDir));
app.use(express.static(config.publicDir));
app.use(session({
  secret: process.env.SESSION_SECRET || 'syncro-ai-secret-2024',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000
  }
}));

// Routes
app.use('/api', require('./routes/api'));
app.use('/syncro', require('./routes/admin'));

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// All frontend routes - serve index.html (SPA)
app.get('*', (req, res) => {
  if (req.path.startsWith('/syncro')) {
    return res.sendFile(path.join(config.publicDir, 'admin.html'));
  }
  res.sendFile(path.join(config.publicDir, 'index.html'));
});

async function startServer() {
  try {
    await connectDB();
    await seedDatabase();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Syncro AI server running on port ${PORT}`);
      console.log(`Admin panel: /syncro`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
