const express = require('express');
const User = require('../models/User');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /users - List all users (Admin Only)
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const users = await User.find()
            .select('-password')
            .sort({ created_at: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch users', message: error.message });
    }
});

// GET /users/:id - Get single user
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        // Users can only view their own profile unless they are admin
        if (req.params.id !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied.' });
        }

        const user = await User.findById(req.params.id).select('-password');

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch user', message: error.message });
    }
});

// GET /users/me/borrowed - Get books currently borrowed by logged-in user
router.get('/me/borrowed', authenticateToken, async (req, res) => {
    try {
        const Book = require('../models/Book');
        const borrowedBooks = await Book.find({
            borrower_id: req.user._id,
            status: 'borrowed'
        });
        res.json(borrowedBooks);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch borrowed books', message: error.message });
    }
});

module.exports = router;
