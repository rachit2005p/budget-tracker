// backend/models/Budget.js
import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    trim: true
  },
  amount: {
    type: Number,
    required: [true, 'Please add an amount'],
    min: 0
  },
  spent: {
    type: Number,
    default: 0
  },
  month: {
    type: String,
    required: true,
    default: () => new Date().toISOString().slice(0, 7) // YYYY-MM format
  }
}, {
  timestamps: true
});

// Prevent duplicate budgets for same user, category and month
budgetSchema.index({ user: 1, category: 1, month: 1 }, { unique: true });

export default mongoose.model('Budget', budgetSchema);