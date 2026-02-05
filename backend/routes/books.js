const express = require('express');
const Book = require('../models/Book');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /books - List all books (Public)
router.get('/', async (req, res) => {
    try {
        const books = await Book.find()
            .populate('borrower_id', 'username')
            .sort({ createdAt: -1 });
        res.json(books);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch books', message: error.message });
    }
});

// GET /books/:id - Get single book
router.get('/:id', async (req, res) => {
    try {
        const book = await Book.findById(req.params.id)
            .populate('borrower_id', 'username');

        if (!book) {
            return res.status(404).json({ error: 'Book not found' });
        }

        res.json(book);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch book', message: error.message });
    }
});

// POST /books - Add a new book (Admin Only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { title, author, cover_image } = req.body;

        if (!title || !author) {
            return res.status(400).json({ error: 'Title and author are required' });
        }

        const book = new Book({
            title,
            author,
            cover_image: cover_image || '',
            status: 'available'
        });

        await book.save();
        res.status(201).json(book);
    } catch (error) {
        res.status(500).json({ error: 'Failed to add book', message: error.message });
    }
});

// PUT /books/:id - Update a book (Admin Only)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { title, author, cover_image, status } = req.body;

        const book = await Book.findById(req.params.id);
        if (!book) {
            return res.status(404).json({ error: 'Book not found' });
        }

        if (title) book.title = title;
        if (author) book.author = author;
        if (cover_image !== undefined) book.cover_image = cover_image;
        if (status) book.status = status;

        await book.save();
        res.json(book);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update book', message: error.message });
    }
});

// DELETE /books/:id - Delete a book (Admin Only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({ error: 'Book not found' });
        }

        if (book.status === 'borrowed') {
            return res.status(400).json({ error: 'Cannot delete a borrowed book. Please wait for it to be returned.' });
        }

        await Book.findByIdAndDelete(req.params.id);
        res.json({ message: 'Book deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete book', message: error.message });
    }
});

module.exports = router;
