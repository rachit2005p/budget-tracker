// frontend/src/components/Budget.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Budget = ({ user, onLogout, darkMode, toggleDarkMode }) => {
  const [tripBudget, setTripBudget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    tripName: '',
    totalBudget: ''
  });

  useEffect(() => {
    fetchTripBudget();
  }, []);

  const fetchTripBudget = async () => {
    try {
      const response = await axios.get('/api/budget');
      if (response.data.success) {
        // Find the active trip budget (assuming only one active at a time)
        const activeBudget = response.data.data.find(budget => budget.isActive) || response.data.data[0];
        setTripBudget(activeBudget || null);
      }
    } catch (error) {
      console.error('Error fetching trip budget:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/budget', {
        totalBudget: parseFloat(formData.totalBudget)
      });

      if (response.data.success) {
        setTripBudget(response.data.data);
        setFormData({
          totalBudget: ''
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

  const deleteTripBudget = async (budgetId) => {
    if (window.confirm('Are you sure you want to delete this trip budget? This will also delete all associated expenses.')) {
      try {
        await axios.delete(`/api/budget/${budgetId}`);
        setTripBudget(null);
      } catch (error) {
        console.error('Error deleting trip budget:', error);
        alert('Error deleting trip budget');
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
            <h1>Trip Budget Manager</h1>
            <p className="auth-subtitle">Plan and track your travel expenses</p>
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
          <Link to="/budget" className="nav-link active">
            ✈️ Trip Budget
          </Link>
          <Link to="/transactions" className="nav-link">
            🏨 Expenses
          </Link>
          <Link to="/ai-recommendations" className="nav-link">
            🎯 Travel Tips
          </Link>
          <button onClick={() => window.history.back()} className="nav-link back-btn">
            ← Back
          </button>
        </nav>

        <div className="page-header">
          <div>
            <h1 className="page-title">Budget</h1>
            <p className="auth-subtitle mb-0">Set your total budget and track expenses</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary"
          >
            {showForm ? '✕ Cancel' : '+ Set Budget'}
          </button>
        </div>

        {showForm && (
          <div className="form-section slide-up">
            <h3>Set Your Budget</h3>
            <form onSubmit={handleSubmit} className="budget-form">
              <div className="form-group">
                <label className="form-label">Total Budget ($)</label>
                <input
                  type="number"
                  name="totalBudget"
                  value={formData.totalBudget}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className="form-input"
                  placeholder="Enter your total budget"
                />
              </div>

              <button type="submit" className="btn btn-primary">
                Set Budget
              </button>
            </form>
          </div>
        )}

        <div className="budget-summary">
          {!tripBudget ? (
            <div className="empty-state">
              <div className="empty-icon">💰</div>
              <h3>No budget set yet</h3>
              <p>Set your total budget to start tracking your expenses.</p>
              <button
                onClick={() => setShowForm(true)}
                className="btn btn-primary"
              >
                Set Budget
              </button>
            </div>
          ) : (
            <div className="trip-budget-card">
              <div className="feature-card slide-up">
                <div className="budget-header">
                  <h3>Your Budget</h3>
                  <button
                    onClick={() => deleteTripBudget(tripBudget._id)}
                    className="delete-btn"
                    title="Delete budget"
                  >
                    ✕
                  </button>
                </div>

                <div className="budget-details">
                  <div className="budget-amount">
                    <span className="label">Total Budget:</span>
                    <span className="value">${tripBudget.totalBudget.toFixed(2)}</span>
                  </div>

                  <div className="budget-spent">
                    <span className="label">Spent:</span>
                    <span className="value">${tripBudget.spent.toFixed(2)}</span>
                  </div>

                  <div className="budget-remaining">
                    <span className="label">Remaining:</span>
                    <span className={`value ${tripBudget.totalBudget - tripBudget.spent < 0 ? 'expense' : 'income'}`}>
                      ${(tripBudget.totalBudget - tripBudget.spent).toFixed(2)}
                    </span>
                  </div>

                  <div className="budget-status">
                    <span className="label">Status:</span>
                    <span className={`value ${tripBudget.isActive ? 'active' : 'inactive'}`}>
                      {tripBudget.isActive ? 'Active Trip' : 'Inactive'}
                    </span>
                  </div>
                </div>

                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min((tripBudget.spent / tripBudget.totalBudget) * 100, 100)}%`,
                      background: (tripBudget.spent / tripBudget.totalBudget) > 1 ?
                        'var(--danger-gradient)' :
                        (tripBudget.spent / tripBudget.totalBudget) > 0.8 ?
                        'var(--warning-gradient)' :
                        'var(--success-gradient)'
                    }}
                  ></div>
                </div>

                <div className="progress-text">
                  {Math.round((tripBudget.spent / tripBudget.totalBudget) * 100)}% of trip budget used
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Budget;