const express = require('express');
const Book = require('../models/Book');
const Transaction = require('../models/Transaction');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// POST /borrow - Borrow a book (Member)
router.post('/borrow', authenticateToken, async (req, res) => {
    try {
        const { bookId, userId } = req.body;
        const borrowerId = userId || req.user._id;

        if (!bookId) {
            return res.status(400).json({ error: 'Book ID is required' });
        }

        const book = await Book.findById(bookId);
        if (!book) {
            return res.status(404).json({ error: 'Book not found' });
        }

        if (book.status === 'borrowed') {
            return res.status(400).json({ error: 'Book is already borrowed' });
        }

        // Update book status
        book.status = 'borrowed';
        book.borrower_id = borrowerId;
        await book.save();

        // Create transaction record
        const transaction = new Transaction({
            user_id: borrowerId,
            book_id: bookId,
            action: 'borrow'
        });
        await transaction.save();

        // Populate the transaction for response
        await transaction.populate('user_id', 'username role');
        await transaction.populate('book_id', 'title author cover_image');

        res.json({
            message: 'Book borrowed successfully',
            book,
            transaction
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to borrow book', message: error.message });
    }
});

// POST /return - Return a book (Member)
router.post('/return', authenticateToken, async (req, res) => {
    try {
        const { bookId } = req.body;

        if (!bookId) {
            return res.status(400).json({ error: 'Book ID is required' });
        }

        const book = await Book.findById(bookId);
        if (!book) {
            return res.status(404).json({ error: 'Book not found' });
        }

        if (book.status === 'available') {
            return res.status(400).json({ error: 'Book is already available' });
        }

        // Check if the user is the one who borrowed the book (or admin)
        if (book.borrower_id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'You can only return books you have borrowed' });
        }

        const borrowerId = book.borrower_id;

        // Update book status
        book.status = 'available';
        book.borrower_id = null;
        await book.save();

        // Create transaction record
        const transaction = new Transaction({
            user_id: borrowerId,
            book_id: bookId,
            action: 'return'
        });
        await transaction.save();

        // Populate the transaction for response
        await transaction.populate('user_id', 'username role');
        await transaction.populate('book_id', 'title author cover_image');

        res.json({
            message: 'Book returned successfully',
            book,
            transaction
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to return book', message: error.message });
    }
});

// GET /history/:userId - Get user's transaction history
router.get('/history/:userId', authenticateToken, async (req, res) => {
    try {
        const { userId } = req.params;

        // Users can only view their own history unless they are admin
        if (userId !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied. You can only view your own history.' });
        }

        const transactions = await Transaction.find({ user_id: userId })
            .sort({ timestamp: -1 });

        res.json(transactions);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch history', message: error.message });
    }
});

// GET /dashboard - Get currently borrowed books (Admin)
router.get('/dashboard', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const borrowedBooks = await Book.find({ status: 'borrowed' })
            .populate('borrower_id', 'username role created_at')
            .sort({ updatedAt: -1 });

        res.json({
            total: borrowedBooks.length,
            books: borrowedBooks
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch dashboard data', message: error.message });
    }
});

module.exports = router;
