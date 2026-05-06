const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0.01, 'Amount must be positive'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    default: 'other',
  },
  note: {
    type: String,
    trim: true,
    maxlength: [200, 'Note too long'],
    default: '',
  },
  date: {
    type: Date,
    default: Date.now,
    index: true,
  },
  isRecurring: {
    type: Boolean,
    default: false,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true,
  },
  guestId: {
    type: String,
    default: null,
    index: true,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

expenseSchema.index({ userId: 1, date: -1 });
expenseSchema.index({ guestId: 1, date: -1 });

module.exports = mongoose.model('Expense', expenseSchema);
