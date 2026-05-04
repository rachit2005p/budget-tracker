// frontend/src/components/Transactions.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Transactions = ({ user, onLogout, darkMode, toggleDarkMode }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: '',
    type: 'expense',
    date: new Date().toISOString().split('T')[0]
  });
  const [categories] = useState([
    'Flights & Transportation', 'Accommodation', 'Food & Dining', 'Activities & Entertainment',
    'Shopping & Souvenirs', 'Emergency Fund', 'Travel Insurance', 'Local Transport'
  ]);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await axios.get('/api/transactions');
      if (response.data.success) {
        setTransactions(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/transactions', {
        ...formData,
        amount: parseFloat(formData.amount)
      });

      if (response.data.success) {
        setTransactions([response.data.data, ...transactions]);
        setFormData({
          description: '',
          amount: '',
          category: '',
          type: 'expense',
          date: new Date().toISOString().split('T')[0]
        });
        setShowForm(false);
      }
    } catch (error) {
      console.error('Error creating transaction:', error);
      alert('Error adding transaction');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const getCategorySuggestions = async () => {
    if (formData.description && formData.amount) {
      try {
        const response = await axios.post('/api/ai/categorize', {
          description: formData.description,
          amount: parseFloat(formData.amount)
        });
        
        if (response.data.success && response.data.data.category) {
          setFormData(prev => ({
            ...prev,
            category: response.data.data.category
          }));
        }
      } catch (error) {
        console.error('Error getting category suggestions:', error);
      }
    }
  };

  const deleteTransaction = async (transactionId) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        await axios.delete(`/api/transactions/${transactionId}`);
        setTransactions(transactions.filter(transaction => transaction._id !== transactionId));
      } catch (error) {
        console.error('Error deleting transaction:', error);
        alert('Error deleting transaction');
      }
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading transactions...</p>
      </div>
    );
  }

  return (
    <div className="dashboard fade-in">
      <div className="page-container">
        <header className="dashboard-header">
          <div className="header-left">
            <h1>Trip Expenses</h1>
            <p className="auth-subtitle">Track your travel spending and expenses</p>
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
          <Link to="/transactions" className="nav-link active">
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
            <h1 className="page-title">Travel Expenses</h1>
            <p className="auth-subtitle mb-0">Track your trip spending and receipts</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary"
          >
            {showForm ? '✕ Cancel' : '+ Add Travel Expense'}
          </button>
        </div>

        {showForm && (
          <div className="form-section slide-up">
            <h3>Add Travel Expense</h3>
            <form onSubmit={handleSubmit} className="transaction-form">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <input
                    type="text"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    onBlur={getCategorySuggestions}
                    required
                    className="form-input"
                    placeholder="Enter transaction description"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Amount ($)</label>
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    onBlur={getCategorySuggestions}
                    required
                    min="0"
                    step="0.01"
                    className="form-input"
                    placeholder="Enter amount"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    required
                    className="form-input"
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>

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
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                    className="form-input"
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary">
                Add Transaction
              </button>
            </form>
          </div>
        )}

        <div className="budget-summary">
          {transactions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🏨</div>
            <h3>No travel expenses recorded yet</h3>
            <p>Start tracking your trip expenses to stay within your travel budget.</p>
            <button
              onClick={() => setShowForm(true)}
              className="btn btn-primary"
            >
              Add Your First Travel Expense
            </button>
            </div>
          ) : (
            <div className="cards-grid">
              {transactions.map((transaction) => (
                <div key={transaction._id} className="feature-card slide-up">
                  <div className="budget-header">
                    <h3>{transaction.description}</h3>
                    <button 
                      onClick={() => deleteTransaction(transaction._id)}
                      className="delete-btn"
                      title="Delete transaction"
                    >
                      ✕
                    </button>
                  </div>
                  
                  <div className="budget-details">
                    <div className="budget-amount">
                      <span className="label">Amount:</span>
                      <span className={`value ${transaction.type}`}>
                        ${transaction.amount.toFixed(2)}
                      </span>
                    </div>
                    
                    <div className="budget-category">
                      <span className="label">Category:</span>
                      <span className="value">{transaction.category}</span>
                    </div>
                    
                    <div className="budget-type">
                      <span className="label">Type:</span>
                      <span className={`value ${transaction.type}`}>
                        {transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
                      </span>
                    </div>
                    
                    <div className="budget-date">
                      <span className="label">Date:</span>
                      <span className="value">{formatDate(transaction.date)}</span>
                    </div>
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

export default Transactions;