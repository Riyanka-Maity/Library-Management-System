const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');

// Initialize app
const app = express();

// Connect to database
connectDB();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Routes
app.use('/api/auth', require('./routes/userRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));
app.use('/api/books', require('./routes/bookRoutes'));
app.use('/api/digital-content', require('./routes/digitalContentRoutes'));

// Basic route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Library Management System API',
    version: '1.0.0',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        getProfile: 'GET /api/auth/me',
      },
      users: {
        getAll: 'GET /api/users',
        getById: 'GET /api/users/:id',
        update: 'PUT /api/users/:id',
        delete: 'DELETE /api/users/:id',
      },
      books: {
        getAll: 'GET /api/books',
        getById: 'GET /api/books/:id',
        search: 'GET /api/books/search?query=keyword',
        create: 'POST /api/books',
        update: 'PUT /api/books/:id',
        delete: 'DELETE /api/books/:id',
      },
      digitalContent: {
        browse: 'GET /api/digital-content',
        search: 'GET /api/digital-content/search?query=keyword',
        getById: 'GET /api/digital-content/:id',
        trending: 'GET /api/digital-content/trending',
        recommended: 'GET /api/digital-content/recommended',
        browseCategory: 'GET /api/digital-content/browse/category/:category',
        download: 'GET /api/digital-content/:id/download',
        upload: 'POST /api/digital-content/upload',
        update: 'PUT /api/digital-content/:id',
        delete: 'DELETE /api/digital-content/:id',
        addReview: 'POST /api/digital-content/:id/review',
        storageInfo: 'GET /api/digital-content/storage/info',
      },
    },
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  // Multer errors
  if (error.message && error.message.includes('File')) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  console.error('Error:', error);
  res.status(500).json({
    success: false,
    message: 'An error occurred',
    error: error.message,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Start server with better error handling
const PORT = parseInt(process.env.PORT, 10) || 5000;
const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Stop the process using that port or set a different PORT in your .env file.`);
    console.error('On Unix/macOS: lsof -i :<port>  (or) sudo kill $(lsof -t -i :<port>)');
    console.error('On Windows: netstat -ano | findstr :<port>  then stop the PID with Task Manager or `taskkill /PID <pid> /F`.');
    process.exit(1);
  }
  console.error('Server error:', err);
  process.exit(1);
});

module.exports = app;
