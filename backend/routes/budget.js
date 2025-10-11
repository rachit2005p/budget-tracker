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

// @desc    Create new budget
// @route   POST /api/budget
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { category, amount, month } = req.body;
    
    const budget = new Budget({
      user: req.user.id,
      category,
      amount,
      month: month || new Date().toISOString().slice(0, 7)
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
        message: 'Budget already exists for this category and month'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error creating budget'
    });
  }
});

// @desc    Get financial summary
// @route   GET /api/budget/summary
// @access  Private
router.get('/summary', async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id });
    const budgets = await Budget.find({ user: req.user.id });

    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    // Calculate budget summary
    const budgetSummary = await Promise.all(
      budgets.map(async (budget) => {
        const categoryExpenses = transactions
          .filter(t => t.category === budget.category && t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);

        return {
          category: budget.category,
          budgeted: budget.amount,
          spent: categoryExpenses,
          remaining: budget.amount - categoryExpenses,
          budgetId: budget._id
        };
      })
    );

    res.json({
      success: true,
      data: {
        totalIncome,
        totalExpenses,
        netIncome: totalIncome - totalExpenses,
        budgetSummary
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

export default router;