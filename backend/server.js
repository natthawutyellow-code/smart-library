const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

const User = require('./models/User');

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, {
  dbName: 'smart_library'
})
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    await seedAdmin();
  })
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Seed Default Admin
async function seedAdmin() {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      const admin = new User({
        username: 'admin',
        password: '123456',
        role: 'admin'
      });
      await admin.save();
      console.log('Default Admin Created: admin / 123456');
    }
  } catch (error) {
    console.error('Error seeding admin:', error);
  }
}

// Import Routes
const authRoutes = require('./routes/auth');
const bookRoutes = require('./routes/books');
const transactionRoutes = require('./routes/transactions');
const userRoutes = require('./routes/users');

// API Endpoints
app.use('/auth', authRoutes);
app.use('/books', bookRoutes);
app.use('/', transactionRoutes); // /borrow, /return, /history, /dashboard
app.use('/users', userRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Smart Library API',
    version: '1.0.0',
    endpoints: {
      auth: {
        register: 'POST /auth/register',
        login: 'POST /auth/login'
      },
      books: {
        list: 'GET /books',
        get: 'GET /books/:id',
        add: 'POST /books (Admin)',
        update: 'PUT /books/:id (Admin)',
        delete: 'DELETE /books/:id (Admin)'
      },
      transactions: {
        borrow: 'POST /borrow (Member)',
        return: 'POST /return (Member)',
        history: 'GET /history/:userId',
        dashboard: 'GET /dashboard (Admin)'
      },
      users: {
        list: 'GET /users (Admin)',
        get: 'GET /users/:id',
        borrowed: 'GET /users/me/borrowed'
      }
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!', message: err.message });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found', message: `Cannot ${req.method} ${req.url}` });
});

// Start server only if not in test mode
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
  });
}

// Export for testing
module.exports = app;
