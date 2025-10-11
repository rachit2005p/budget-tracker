// backend/routes/ai.js
import express from 'express';
import axios from 'axios';
import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.use(auth);

// @desc    Get AI budget recommendations
// @route   POST /api/ai/recommendations
// @access  Private
router.post('/recommendations', async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id });
    const budgets = await Budget.find({ user: req.user.id });

    // Prepare financial data
    const financialData = {
      monthlyIncome: transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0),
      monthlyExpenses: transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0),
      expenseBreakdown: transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => {
          acc[t.category] = (acc[t.category] || 0) + t.amount;
          return acc;
        }, {}),
      currentBudgets: budgets.reduce((acc, b) => {
        acc[b.category] = b.amount;
        return acc;
      }, {})
    };

    // Get AI recommendations
    const recommendations = await generateAIRecommendations(financialData);
    
    res.json({
      success: true,
      data: recommendations
    });
  } catch (error) {
    console.error('AI recommendations error:', error);
    // Fallback to basic recommendations
    const fallback = generateFallbackRecommendations();
    res.json({
      success: true,
      data: fallback
    });
  }
});

// @desc    Categorize transaction using AI
// @route   POST /api/ai/categorize
// @access  Private
router.post('/categorize', async (req, res) => {
  try {
    const { description, amount } = req.body;
    
    const category = await categorizeWithAI(description, amount);
    
    res.json({
      success: true,
      data: { category }
    });
  } catch (error) {
    console.error('Categorization error:', error);
    res.json({
      success: true,
      data: { category: 'Other' }
    });
  }
});

// Helper functions
async function generateAIRecommendations(data) {
  // Simple AI logic - can be enhanced with real AI API
  const netIncome = data.monthlyIncome - data.monthlyExpenses;
  const savingsRate = (netIncome / data.monthlyIncome) * 100;
  
  let riskLevel = 'low';
  let message = 'Your finances look healthy!';
  
  if (netIncome < 0) {
    riskLevel = 'high';
    message = 'You are spending more than you earn. Consider reducing expenses.';
  } else if (savingsRate < 20) {
    riskLevel = 'medium';
    message = 'Consider increasing your savings rate for better financial health.';
  }

  const savingsTips = [
    'Track your daily expenses to identify spending patterns',
    'Set up automatic transfers to savings account',
    'Review and cancel unused subscriptions',
    'Meal prep to reduce food expenses',
    'Use cashback and reward programs wisely'
  ];

  // Generate budget adjustments based on spending patterns
  const budgetAdjustments = Object.entries(data.expenseBreakdown)
    .filter(([category, amount]) => amount > data.currentBudgets[category] * 1.2)
    .map(([category, amount]) => ({
      category,
      currentSpending: amount,
      suggestedBudget: Math.round(amount * 1.1), // 10% buffer
      reason: 'Current spending exceeds budget significantly'
    }));

  return {
    riskLevel,
    message,
    savingsTips,
    budgetAdjustments,
    financialHealth: {
      savingsRate: Math.round(savingsRate),
      netIncome,
      emergencyFundScore: calculateEmergencyFundScore(data)
    }
  };
}

function generateFallbackRecommendations() {
  return {
    riskLevel: 'low',
    message: 'Based on general financial principles',
    savingsTips: [
      'Save at least 20% of your income',
      'Build an emergency fund covering 3-6 months of expenses',
      'Invest for long-term growth',
      'Avoid high-interest debt'
    ],
    budgetAdjustments: [],
    financialHealth: {
      savingsRate: 0,
      netIncome: 0,
      emergencyFundScore: 0
    }
  };
}

async function categorizeWithAI(description, amount) {
  // Simple rule-based categorization
  const desc = description.toLowerCase();
  
  const categories = {
    'Food': ['restaurant', 'cafe', 'grocery', 'supermarket', 'food', 'eat', 'dining'],
    'Transport': ['uber', 'lyft', 'taxi', 'bus', 'train', 'metro', 'gas', 'fuel', 'parking'],
    'Entertainment': ['movie', 'netflix', 'spotify', 'game', 'concert', 'theater'],
    'Shopping': ['amazon', 'walmart', 'target', 'mall', 'store', 'shop'],
    'Bills': ['electric', 'water', 'internet', 'phone', 'utility', 'bill'],
    'Healthcare': ['hospital', 'doctor', 'pharmacy', 'medical', 'dental'],
    'Income': ['salary', 'paycheck', 'bonus', 'refund', 'deposit']
  };

  for (const [category, keywords] of Object.entries(categories)) {
    if (keywords.some(keyword => desc.includes(keyword))) {
      return category;
    }
  }

  return amount > 0 ? 'Income' : 'Other';
}

function calculateEmergencyFundScore(data) {
  const monthlyExpenses = data.monthlyExpenses;
  const idealEmergencyFund = monthlyExpenses * 3; // 3 months coverage
  // This is a simplified calculation
  return Math.min(100, Math.round((data.monthlyIncome / idealEmergencyFund) * 100));
}

export default router;