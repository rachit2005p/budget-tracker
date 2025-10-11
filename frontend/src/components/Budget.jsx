// frontend/src/components/Budget.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Budget = ({ user, onLogout, darkMode, toggleDarkMode }) => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    month: new Date().toISOString().slice(0, 7)
  });
  const [categories] = useState([
    'Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 'Healthcare', 'Savings', 'Other'
  ]);

  useEffect(() => {
    fetchBudgets();
  }, []);

  const fetchBudgets = async () => {
    try {
      const response = await axios.get('/api/budget');
      if (response.data.success) {
        setBudgets(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching budgets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/budget', {
        ...formData,
        amount: parseFloat(formData.amount)
      });

      if (response.data.success) {
        setBudgets([...budgets, response.data.data]);
        setFormData({
          category: '',
          amount: '',
          month: new Date().toISOString().slice(0, 7)
        });
        setShowForm(false);
      }
    } catch (error) {
      console.error('Error creating budget:', error);
      alert(error.response?.data?.message || 'Error creating budget');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const deleteBudget = async (budgetId) => {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      try {
        await axios.delete(`/api/budget/${budgetId}`);
        setBudgets(budgets.filter(budget => budget._id !== budgetId));
      } catch (error) {
        console.error('Error deleting budget:', error);
        alert('Error deleting budget');
      }
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading your budgets...</p>
      </div>
    );
  }

  return (
    <div className="dashboard fade-in">
      <div className="page-container">
        <header className="dashboard-header">
          <div className="header-left">
            <h1>Budget Management</h1>
            <p className="auth-subtitle">Plan and track your spending categories</p>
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
            📊 Dashboard
          </Link>
          <Link to="/budget" className="nav-link active">
            💰 Budget
          </Link>
          <Link to="/transactions" className="nav-link">
            💳 Transactions
          </Link>
          <Link to="/ai-recommendations" className="nav-link">
            🤖 AI Advisor
          </Link>
        </nav>

        <div className="page-header">
          <div>
            <h1 className="page-title">Your Budgets</h1>
            <p className="auth-subtitle mb-0">Manage your monthly spending limits</p>
          </div>
          <button 
            onClick={() => setShowForm(!showForm)} 
            className="btn btn-primary"
          >
            {showForm ? '✕ Cancel' : '+ Add Budget'}
          </button>
        </div>

        {showForm && (
          <div className="form-section slide-up">
            <h3>Create New Budget</h3>
            <form onSubmit={handleSubmit} className="budget-form">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                    className="form-input"
                  >
                    <option value="">Select Category</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Amount ($)</label>
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.01"
                    className="form-input"
                    placeholder="Enter budget amount"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Month</label>
                  <input
                    type="month"
                    name="month"
                    value={formData.month}
                    onChange={handleChange}
                    required
                    className="form-input"
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary">
                Create Budget
              </button>
            </form>
          </div>
        )}

        <div className="budget-summary">
          {budgets.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">💰</div>
              <h3>No budgets created yet</h3>
              <p>Start by creating your first budget to track your spending effectively.</p>
              <button 
                onClick={() => setShowForm(true)} 
                className="btn btn-primary"
              >
                Create Your First Budget
              </button>
            </div>
          ) : (
            <div className="cards-grid">
              {budgets.map((budget) => (
                <div key={budget._id} className="feature-card slide-up">
                  <div className="budget-header">
                    <h3>{budget.category}</h3>
                    <button 
                      onClick={() => deleteBudget(budget._id)}
                      className="delete-btn"
                      title="Delete budget"
                    >
                      ✕
                    </button>
                  </div>
                  
                  <div className="budget-details">
                    <div className="budget-amount">
                      <span className="label">Budgeted:</span>
                      <span className="value">${budget.amount.toFixed(2)}</span>
                    </div>
                    
                    <div className="budget-spent">
                      <span className="label">Spent:</span>
                      <span className="value">${budget.spent.toFixed(2)}</span>
                    </div>
                    
                    <div className="budget-remaining">
                      <span className="label">Remaining:</span>
                      <span className={`value ${budget.amount - budget.spent < 0 ? 'expense' : 'income'}`}>
                        ${(budget.amount - budget.spent).toFixed(2)}
                      </span>
                    </div>
                    
                    <div className="budget-month">
                      <span className="label">Month:</span>
                      <span className="value">{budget.month}</span>
                    </div>
                  </div>

                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{
                        width: `${Math.min((budget.spent / budget.amount) * 100, 100)}%`,
                        background: (budget.spent / budget.amount) > 1 ? 
                          'var(--danger-gradient)' : 
                          (budget.spent / budget.amount) > 0.8 ? 
                          'var(--warning-gradient)' : 
                          'var(--success-gradient)'
                      }}
                    ></div>
                  </div>
                  
                  <div className="progress-text">
                    {Math.round((budget.spent / budget.amount) * 100)}% used
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Budget;