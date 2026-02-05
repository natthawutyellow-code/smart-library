const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    book_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Book',
        required: true
    },
    action: {
        type: String,
        enum: ['borrow', 'return'],
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

// Populate user and book details when querying
transactionSchema.pre(/^find/, function (next) {
    this.populate('user_id', 'username role')
        .populate('book_id', 'title author cover_image');
    next();
});

module.exports = mongoose.model('Transaction', transactionSchema);
