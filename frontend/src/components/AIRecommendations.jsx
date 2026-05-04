// frontend/src/components/AIRecommendations.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const AIRecommendations = ({ user, onLogout, darkMode, toggleDarkMode }) => {
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const getRecommendations = async () => {
    setLoading(true);
    try {
      const response = await axios.post('/api/ai/recommendations');
      if (response.data.success) {
        setRecommendations(response.data.data);
      }
    } catch (error) {
      console.error('Error getting AI recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshRecommendations = async () => {
    setRefreshing(true);
    await getRecommendations();
    setRefreshing(false);
  };

  useEffect(() => {
    getRecommendations();
  }, []);

  const getRiskLevelColor = (riskLevel) => {
    switch (riskLevel) {
      case 'low': return 'var(--success-gradient)';
      case 'medium': return 'var(--warning-gradient)';
      case 'high': return 'var(--danger-gradient)';
      default: return 'var(--primary-gradient)';
    }
  };

  const getHealthScoreColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Analyzing your travel budget with AI...</p>
      </div>
    );
  }

  return (
    <div className="dashboard fade-in">
      <div className="page-container">
        <header className="dashboard-header">
          <div className="header-left">
            <h1>Travel Budget Advisor</h1>
            <p className="auth-subtitle">Smart travel planning powered by AI</p>
          </div>
          <div className="header-actions">
            <div className="user-info">
              <div className="user-avatar">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <span>Welcome, {user?.name}</span>
            </div>
            <button onClick={toggleDarkMode} className="theme-toggle">
              {darkMode ? '☀️ Light' : '🌙 Dark'}
            </button>
            <button onClick={onLogout} className="logout-btn">
              Logout
            </button>
          </div>
        </header>

        <nav className="dashboard-nav">
          <Link to="/dashboard" className="nav-link">
            📊 Trip Overview
          </Link>
          <Link to="/budget" className="nav-link">
            ✈️ Trip Budget
          </Link>
          <Link to="/transactions" className="nav-link">
            🏨 Expenses
          </Link>
          <Link to="/ai-recommendations" className="nav-link active">
            🎯 Travel Tips
          </Link>
        </nav>

        <div className="page-header">
          <div>
            <h1 className="page-title">Travel Tips & Advice</h1>
            <p className="auth-subtitle mb-0">AI-powered travel budgeting insights</p>
          </div>
          <button
            onClick={refreshRecommendations}
            className="btn btn-primary"
            disabled={refreshing}
          >
            {refreshing ? '🔄 Refreshing...' : '🔄 Refresh'}
          </button>
        </div>

        <div className="recommendations-content">
          {recommendations ? (
            <>
              {/* Risk Level Card */}
              <div className="feature-card" style={{ borderLeft: `4px solid ${getRiskLevelColor(recommendations.riskLevel)}` }}>
                <div className="card-header">
                  <h3>Travel Budget Health Assessment</h3>
                  <div 
                    className="risk-badge"
                    style={{ 
                      background: getRiskLevelColor(recommendations.riskLevel),
                      color: 'white',
                      padding: '8px 16px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '600'
                    }}
                  >
                    {recommendations.riskLevel.toUpperCase()} RISK
                  </div>
                </div>
                <p className="risk-message" style={{ fontSize: '16px', lineHeight: '1.6' }}>
                  {recommendations.message}
                </p>
                
                {recommendations.financialHealth && (
                  <div className="health-metrics">
                    <div className="metric">
                      <span className="label">Budget Adherence</span>
                      <span
                        className="value"
                        style={{ color: getHealthScoreColor(recommendations.financialHealth.savingsRate) }}
                      >
                        {recommendations.financialHealth.savingsRate}%
                      </span>
                    </div>
                    <div className="metric">
                      <span className="label">Trip Savings</span>
                      <span
                        className="value"
                        style={{ color: getHealthScoreColor(recommendations.financialHealth.emergencyFundScore) }}
                      >
                        {recommendations.financialHealth.emergencyFundScore}/100
                      </span>
                    </div>
                    <div className="metric">
                      <span className="label">Trip Balance</span>
                      <span className={`value ${recommendations.financialHealth.netIncome >= 0 ? 'income' : 'expense'}`}>
                        ${recommendations.financialHealth.netIncome.toFixed(2)}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Savings Tips */}
              <div className="feature-card">
                <h3>💡 Smart Travel Savings Tips</h3>
                <div className="tips-list">
                  {recommendations.savingsTips.map((tip, index) => (
                    <div key={index} className="tip-item">
                      <span className="tip-number">{index + 1}</span>
                      <span className="tip-text">{tip}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Travel-Specific Tips */}
              <div className="feature-card">
                <h3>✈️ Travel Planning Tips</h3>
                <div className="tips-list">
                  <div className="tip-item">
                    <span className="tip-number">1</span>
                    <span className="tip-text">Book flights during mid-week for better rates</span>
                  </div>
                  <div className="tip-item">
                    <span className="tip-number">2</span>
                    <span className="tip-text">Use travel rewards cards for booking expenses</span>
                  </div>
                  <div className="tip-item">
                    <span className="tip-number">3</span>
                    <span className="tip-text">Set price alerts for flights and hotels</span>
                  </div>
                  <div className="tip-item">
                    <span className="tip-number">4</span>
                    <span className="tip-text">Consider all-inclusive packages for predictable costs</span>
                  </div>
                </div>
              </div>

              {/* Budget Adjustments */}
              {recommendations.budgetAdjustments && recommendations.budgetAdjustments.length > 0 && (
                <div className="feature-card">
                  <h3>📊 Suggested Travel Budget Adjustments</h3>
                  <div className="adjustments-list">
                    {recommendations.budgetAdjustments.map((adjustment, index) => (
                      <div key={index} className="adjustment-item">
                        <div className="adjustment-header">
                          <span className="category">{adjustment.category}</span>
                          <span className="suggestion">
                            ${adjustment.suggestedBudget?.toFixed(2) || adjustment.suggestedAmount?.toFixed(2)}
                          </span>
                        </div>
                        {adjustment.reason && (
                          <p className="adjustment-reason">{adjustment.reason}</p>
                        )}
                        {adjustment.currentSpending && (
                          <div className="spending-comparison">
                            <span>Current: ${adjustment.currentSpending.toFixed(2)}</span>
                            <span>Suggested: ${adjustment.suggestedBudget.toFixed(2)}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* General Financial Advice */}
              <div className="feature-card">
                <h3>🎯 Long-term Travel Strategy</h3>
                <div className="strategy-list">
                  <div className="strategy-item">
                    <strong>Emergency Fund:</strong> Keep 10-15% of trip budget for unexpected expenses
                  </div>
                  <div className="strategy-item">
                    <strong>Booking Strategy:</strong> Book flights and accommodation 2-3 months in advance for best rates
                  </div>
                  <div className="strategy-item">
                    <strong>Flexible Planning:</strong> Allocate budget across categories with 10% flexibility
                  </div>
                  <div className="strategy-item">
                    <strong>Travel Rewards:</strong> Use credit cards with travel rewards for future trips
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🎯</div>
              <h3>Travel Tips Unavailable</h3>
              <p>We're having trouble generating travel recommendations right now. Please try again later.</p>
              <button onClick={getRecommendations} className="btn btn-primary">
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIRecommendations;