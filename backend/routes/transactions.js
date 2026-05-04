import express from 'express';
import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(auth);

// @desc    Get all transactions for user
// @route   GET /api/transactions
// @access  Private
router.get('/', async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id }).sort({ date: -1 });
    res.json({
      success: true,
      data: transactions
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching transactions'
    });
  }
});

// @desc    Create new transaction
// @route   POST /api/transactions
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { description, amount, category, type, date } = req.body;

    const transaction = new Transaction({
      user: req.user.id,
      description,
      amount,
      category,
      type,
      date: date ? new Date(date) : new Date()
    });

    const createdTransaction = await transaction.save();

    // Update budget spent amount if it's an expense
    if (type === 'expense') {
      const activeBudget = await Budget.findOne({
        user: req.user.id,
        isActive: true
      });

      if (activeBudget) {
        activeBudget.spent += amount;
        await activeBudget.save();
      }
    }

    res.status(201).json({
      success: true,
      data: createdTransaction
    });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating transaction'
    });
  }
});

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    // Check if transaction belongs to user
    if (transaction.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to delete this transaction'
      });
    }

    // Update budget spent amount if it was an expense
    if (transaction.type === 'expense') {
      const activeBudget = await Budget.findOne({
        user: req.user.id,
        isActive: true
      });

      if (activeBudget) {
        activeBudget.spent -= transaction.amount;
        await activeBudget.save();
      }
    }

    await Transaction.findByIdAndDelete(req.params.id);
    res.json({
      success: true,
      message: 'Transaction deleted successfully'
    });
  } catch (error) {
    console.error('Delete transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting transaction'
    });
  }
});

export default router;
