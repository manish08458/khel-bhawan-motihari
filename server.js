/**
 * Khel Bhawan Motihari - Express Server
 * Connects MongoDB, serves frontend, and API routes
 */
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const contactRoutes = require('./routes/contact');
const photosRoutes = require('./routes/photos');
const uploadRoutes = require('./routes/upload');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/khel-bhawan-gym';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from public folder
app.use(express.static(path.join(__dirname, 'public')));

// Serve uploaded images at /uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API routes
app.use('/api/contact', contactRoutes);
app.use('/api/photos', photosRoutes);
app.use('/api/upload', uploadRoutes);

// SPA fallback: serve index.html for root, admin.html for /admin
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Handle 404 for API routes (must be before error handler)
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

// Global error handler middleware (must be last, after all routes and 404 handlers)
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

// Function to check and free port if needed
function startServer() {
  // Bind to 0.0.0.0 so mobile devices on same WiFi can connect
  const HOST = '0.0.0.0';
  const server = app.listen(PORT, HOST, () => {
    const os = require('os');
    const ifaces = os.networkInterfaces();
    let localIP = 'localhost';
    for (const name of Object.keys(ifaces)) {
      for (const iface of ifaces[name]) {
        if (iface.family === 'IPv4' && !iface.internal) {
          localIP = iface.address;
          break;
        }
      }
    }
    console.log(`Khel Bhawan Motihari server running at http://localhost:${PORT}`);
    console.log(`Mobile (same WiFi): http://${localIP}:${PORT}`);
  });
  
  // Handle server errors (e.g., port already in use)
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n⚠️  Port ${PORT} is already in use!`);
      console.error(`Attempting to free the port...`);
      
      // Try to kill the process using the port
      const { exec } = require('child_process');
      exec(`lsof -ti:${PORT} | xargs kill -9 2>/dev/null`, (error) => {
        if (error) {
          console.error(`\n❌ Could not automatically free port ${PORT}.`);
          console.error(`Please manually kill the process:`);
          console.error(`   lsof -ti:${PORT} | xargs kill -9\n`);
          process.exit(1);
        } else {
          console.log(`✅ Port ${PORT} freed. Restarting server...\n`);
          setTimeout(() => {
            startServer();
          }, 1000);
        }
      });
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });
}

// Connect to MongoDB and start server
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    startServer();
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});
