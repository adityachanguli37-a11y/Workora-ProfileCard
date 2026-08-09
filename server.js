const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const profileRoutes = require('./routes/profiles');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

// View Engine Setup (EJS)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database Connection Handling
let dbStatus = 'unconfigured';

if (!MONGODB_URI) {
  console.warn('------------------------------------------------------------------');
  console.warn('⚠️  MONGODB_URI is missing from environment variables.');
  console.warn('   The server will run in preview mode using session memory storage.');
  console.warn('   To persist profiles to database, configure MONGODB_URI in .env');
  console.warn('------------------------------------------------------------------');
} else {
  console.log('🔄 Attempting connection to MongoDB Atlas...');
  mongoose
    .connect(MONGODB_URI)
    .then(() => {
      dbStatus = 'connected';
      console.log('✅ Connected successfully to MongoDB Atlas.');
    })
    .catch((err) => {
      dbStatus = 'failed';
      console.error('❌ MongoDB Atlas Connection Error:', err.message);
      console.warn('   Server continues running gracefully. Set valid MONGODB_URI in .env.');
    });
}

// Attach routes
app.use('/', profileRoutes);

// 404 Not Found Middleware
app.use((req, res, next) => {
  res.status(404).render('profile', {
    profile: null,
    error: `The requested endpoint (${req.originalUrl}) was not found on this server.`,
    dbWarning: null,
    title: '404 Page Not Found'
  });
});

// Centralized Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Application Error:', err);

  const statusCode = err.status || 500;
  
  if (req.accepts('json')) {
    return res.status(statusCode).json({
      status: 'error',
      message: err.message || 'An unexpected internal server error occurred.'
    });
  }

  res.status(statusCode).render('profile', {
    profile: null,
    error: 'An internal server error occurred while processing your request. Please try again.',
    dbWarning: null,
    title: 'Server Error'
  });
});

// Start Server when run directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`========================================================`);
    console.log(`🚀 Workora Profile Card Generator is live!`);
    console.log(`🌐 Server running at: http://localhost:${PORT}`);
    console.log(`🏥 Health check:      http://localhost:${PORT}/health`);
    console.log(`========================================================`);
  });
}

module.exports = app;

