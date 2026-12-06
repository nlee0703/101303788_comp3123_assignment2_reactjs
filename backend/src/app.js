const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoose = require('mongoose');

const config = require('./config/env');
const userRoutes = require('./routes/userRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const requestLogger = require('./middleware/requestLogger');
const { apiLimiter } = require('./middleware/rateLimiters');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { UPLOAD_DIR } = require('./middleware/upload');

const app = express();

// Security headers. crossOriginResourcePolicy is relaxed so the React app
// (a different origin: port 3000) is allowed to show images from /uploads.
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.disable('x-powered-by');

// CORS: only the React app's origin may call the API from a browser.
// The Authorization header must be allowed so the JWT can be sent.
app.use(cors({
    origin: config.corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Parse JSON bodies, with a size limit to reject oversized payloads
app.use(express.json({ limit: '10kb' }));

app.use(requestLogger);

// Uploaded profile pictures, e.g. GET /uploads/<random-name>.jpg
app.use('/uploads', express.static(UPLOAD_DIR, { dotfiles: 'deny', index: false }));

// Health check: is the server up, and is the database connected?
app.get('/health', (req, res) => {
    const dbConnected = mongoose.connection.readyState === 1;
    res.status(dbConnected ? 200 : 503).json({
        status: dbConnected,
        message: dbConnected ? 'Server is healthy' : 'Server is running but the database is not connected',
        database: dbConnected ? 'connected' : 'disconnected',
        uptime_seconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString()
    });
});

app.use('/api', apiLimiter);
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/emp', employeeRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
