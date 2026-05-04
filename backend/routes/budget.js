// backend/routes/budget.js
import express from 'express';
import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(auth);

// @desc    Get all budgets for user
// @route   GET /api/budget
// @access  Private
router.get('/', async (req, res) => {
  try {
    const budgets = await Budget.find({ user: req.user.id });
    res.json({
      success: true,
      data: budgets
    });
  } catch (error) {
    console.error('Get budgets error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching budgets'
    });
  }
});

// @desc    Create new trip budget
// @route   POST /api/budget
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { totalBudget } = req.body;

    const budget = new Budget({
      user: req.user.id,
      totalBudget
    });

    const createdBudget = await budget.save();
    res.status(201).json({
      success: true,
      data: createdBudget
    });
  } catch (error) {
    console.error('Create budget error:', error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Trip with this name already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error creating trip budget'
    });
  }
});

// @desc    Get trip budget summary
// @route   GET /api/budget/summary
// @access  Private
router.get('/summary', async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id });
    const activeBudget = await Budget.findOne({
      user: req.user.id,
      isActive: true
    });

    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    let tripSummary = null;
    if (activeBudget) {
      tripSummary = {
        totalBudget: activeBudget.totalBudget,
        spent: totalExpenses,
        remaining: activeBudget.totalBudget - totalExpenses,
        budgetId: activeBudget._id,
        isActive: activeBudget.isActive
      };
    }

    res.json({
      success: true,
      data: {
        totalIncome,
        totalExpenses,
        netIncome: totalIncome - totalExpenses,
        tripSummary
      }
    });
  } catch (error) {
    console.error('Summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating summary'
    });
  }
});

// @desc    Delete trip budget
// @route   DELETE /api/budget/:id
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Trip budget not found'
      });
    }

    // Check if budget belongs to user
    if (budget.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to delete this budget'
      });
    }

    await Budget.findByIdAndDelete(req.params.id);
    res.json({
      success: true,
      message: 'Trip budget deleted successfully'
    });
  } catch (error) {
    console.error('Delete budget error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting trip budget'
    });
  }
});

// @desc    Update trip budget
// @route   PUT /api/budget/:id
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Trip budget not found'
      });
    }

    // Check if budget belongs to user
    if (budget.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update this budget'
      });
    }

    const updatedBudget = await Budget.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json({
      success: true,
      data: updatedBudget
    });
  } catch (error) {
    console.error('Update budget error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating trip budget'
    });
  }
});

export default router;
