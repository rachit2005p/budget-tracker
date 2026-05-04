// backend/models/Budget.js
import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  totalBudget: {
    type: Number,
    required: [true, 'Please add total budget amount'],
    min: 0
  },
  spent: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Prevent duplicate trip names for same user
budgetSchema.index({ user: 1, tripName: 1 }, { unique: true });

export default mongoose.model('Budget', budgetSchema);
