// ============================================================
// In-Memory Data Store (simulates database for development)
// ============================================================

const { v4: uuidv4 } = require('uuid');

class DataStore {
  constructor() {
    this.users = new Map();
    this.transactions = new Map();
    this.escrows = new Map();
    this.listings = new Map();
    this.reviews = new Map();
    this.disputes = new Map();
    this.sessions = new Map();
  }

  // Seed initial demo data
  seedDemoData() {
    const demoUserId = uuidv4();
    this.users.set(demoUserId, {
      id: demoUserId,
      username: 'demouser',
      email: 'demo@groqily.com',
      password: '$2b$12$ZEYov2a7uor7qi39/gW05.151dTT8YMfK4tM3m4lsKCAdZ9pDpro2', // "password123"
      fullName: 'Demo User',
      avatar: null,
      bio: 'Welcome to Groqily!',
      role: 'user',
      isVerified: true,
      isActive: true,
      wallet: {
        balance: 1000.00,
        locked: 0.00,
        currency: 'USD'
      },
      stats: {
        totalTransactions: 0,
        completedJobs: 0,
        rating: 5.0,
        joinedDate: new Date().toISOString()
      },
      preferences: {
        notifications: true,
        twoFactorEnabled: false,
        language: 'en',
        theme: 'system'
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    const adminUserId = uuidv4();
    this.users.set(adminUserId, {
      id: adminUserId,
      username: 'admin',
      email: 'admin@groqily.com',
      password: '$2b$12$YQ3TnyPGXuvtiIxXj.4IW.1XolSkxNcM8huXkYRXePrPjyJXrZE4q', // "admin12345"
      fullName: 'Groqily Admin',
      avatar: null,
      bio: 'Platform administrator',
      role: 'admin',
      isVerified: true,
      isActive: true,
      wallet: {
        balance: 0.00,
        locked: 0.00,
        currency: 'USD'
      },
      stats: {
        totalTransactions: 0,
        completedJobs: 0,
        rating: 0.0,
        joinedDate: new Date().toISOString()
      },
      preferences: {
        notifications: true,
        twoFactorEnabled: false,
        language: 'en',
        theme: 'system'
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    console.log(`✅ Demo data seeded: 2 users created (demo user + admin)`);
  }

  // Clear all data
  clearAll() {
    this.users.clear();
    this.transactions.clear();
    this.escrows.clear();
    this.listings.clear();
    this.reviews.clear();
    this.disputes.clear();
    this.sessions.clear();
  }
}

// Singleton instance
const db = new DataStore();

module.exports = db;