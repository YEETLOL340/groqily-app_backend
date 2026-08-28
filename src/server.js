// ============================================================
// Groqily Backend Server - Main Entry Point
// ============================================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./config/db');
const routes = require('./routes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// ============================================================
// App Configuration
// ============================================================

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================================
// Middleware
// ============================================================

// CORS - allow all origins in development
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// ============================================================
// Routes
// ============================================================

app.use('/api', routes);

// ============================================================
// Error Handling
// ============================================================

app.use(notFoundHandler);
app.use(errorHandler);

// ============================================================
// Server Initialization
// ============================================================

function startServer() {
  // Seed demo data
  db.seedDemoData();

  app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log(`  🚀 Groqily Backend Server`);
    console.log(`  🌐 http://localhost:${PORT}`);
    console.log(`  📋 API Base: http://localhost:${PORT}/api`);
    console.log(`  💚 Health:   http://localhost:${PORT}/api/health`);
    console.log('='.repeat(50));
    console.log(`\n📌 Endpoints:`);
    console.log(`  POST   /api/auth/register       - Register`);
    console.log(`  POST   /api/auth/login          - Login`);
    console.log(`  POST   /api/auth/logout         - Logout`);
    console.log(`  GET    /api/auth/me             - Get profile`);
    console.log(`  PUT    /api/auth/profile        - Update profile`);
    console.log(`  PUT    /api/auth/change-password - Change password`);
    console.log(`  DELETE /api/auth/account        - Delete account`);
    console.log(`  GET    /api/users               - Get all users`);
    console.log(`  GET    /api/users/:id           - Get user`);
    console.log(`  POST   /api/transactions        - Create transaction`);
    console.log(`  GET    /api/transactions        - Get transactions`);
    console.log(`  POST   /api/escrows             - Create escrow`);
    console.log(`  GET    /api/escrows             - Get escrows`);
    console.log(`  PUT    /api/escrows/:id/release - Release escrow`);
    console.log(`  PUT    /api/escrows/:id/dispute - Dispute escrow`);
    console.log(`  POST   /api/listings            - Create listing`);
    console.log(`  GET    /api/listings            - Get listings`);
    console.log(`  GET    /api/listings/:id        - Get listing`);
    console.log(`  PUT    /api/listings/:id        - Update listing`);
    console.log(`  DELETE /api/listings/:id        - Delete listing`);
    console.log(`  POST   /api/reviews             - Create review`);
    console.log(`  GET    /api/reviews             - Get reviews`);
    console.log(`  GET    /api/health              - Health check\n`);
  });
}

// ============================================================
// Start
// ============================================================

startServer();