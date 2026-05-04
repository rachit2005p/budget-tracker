import express from 'express';
import auth from '../middleware/auth.js';

const router = express.Router();

router.use(auth);

// @desc    Categorize transaction using AI
// @route   POST /api/ai/categorize
// @access  Private
router.post('/categorize', async (req, res) => {
  try {
    const { description, amount } = req.body;

    // Simple AI categorization based on keywords
    let category = 'Other';

    const lowerDesc = description.toLowerCase();

    if (lowerDesc.includes('flight') || lowerDesc.includes('plane') || lowerDesc.includes('airline')) {
      category = 'Flights & Transportation';
    } else if (lowerDesc.includes('hotel') || lowerDesc.includes('motel') || lowerDesc.includes('bnb') || lowerDesc.includes('airbnb')) {
      category = 'Accommodation';
    } else if (lowerDesc.includes('restaurant') || lowerDesc.includes('food') || lowerDesc.includes('dinner') || lowerDesc.includes('lunch') || lowerDesc.includes('breakfast')) {
      category = 'Food & Dining';
    } else if (lowerDesc.includes('taxi') || lowerDesc.includes('uber') || lowerDesc.includes('lyft') || lowerDesc.includes('bus') || lowerDesc.includes('train') || lowerDesc.includes('metro')) {
      category = 'Local Transport';
    } else if (lowerDesc.includes('museum') || lowerDesc.includes('tour') || lowerDesc.includes('activity') || lowerDesc.includes('entertainment') || lowerDesc.includes('show')) {
      category = 'Activities & Entertainment';
    } else if (lowerDesc.includes('shop') || lowerDesc.includes('gift') || lowerDesc.includes('souvenir') || lowerDesc.includes('clothes')) {
      category = 'Shopping & Souvenirs';
    } else if (lowerDesc.includes('insurance')) {
      category = 'Travel Insurance';
    } else if (lowerDesc.includes('emergency') || lowerDesc.includes('medical')) {
      category = 'Emergency Fund';
    }

    res.json({
      success: true,
      data: {
        category,
        confidence: 0.8 // Mock confidence score
      }
    });
  } catch (error) {
    console.error('AI categorize error:', error);
    res.status(500).json({
      success: false,
      message: 'Error categorizing transaction'
    });
  }
});

// @desc    Get AI travel recommendations
// @route   GET /api/ai/recommendations
// @access  Private
router.get('/recommendations', async (req, res) => {
  try {
    // Mock AI recommendations for travel
    const recommendations = [
      {
        type: 'budget',
        title: 'Budget Alert',
        message: 'You\'re approaching 80% of your trip budget. Consider reducing discretionary spending.',
        priority: 'high'
      },
      {
        type: 'saving',
        title: 'Save on Local Transport',
        message: 'Consider using public transportation instead of taxis to save up to 50% on local travel costs.',
        priority: 'medium'
      },
      {
        type: 'experience',
        title: 'Free Activities',
        message: 'Many cities offer free walking tours and museum days. Check local tourism websites for free experiences.',
        priority: 'low'
      }
    ];

    res.json({
      success: true,
      data: recommendations
    });
  } catch (error) {
    console.error('AI recommendations error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating recommendations'
    });
  }
});

export default router;
