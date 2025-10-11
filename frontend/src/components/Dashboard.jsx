// frontend/src/components/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = ({ user, onLogout, darkMode, toggleDarkMode }) => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      const response = await axios.get('/api/budget/summary');
      if (response.data.success) {
        setSummary(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching summary:', error);
    } finally {
      setLoading(false);
    }
  };

  const expenseData = {
    labels: summary?.budgetSummary.map(item => item.category) || [],
    datasets: [
      {
        label: 'Amount Spent',
        data: summary?.budgetSummary.map(item => item.spent) || [],
        backgroundColor: [
          '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#FF6384', '#C9CBCF'
        ],
        borderWidth: 2,
        borderColor: darkMode ? '#1e293b' : '#ffffff',
      },
    ],
  };

  const monthlyData = {
    labels: ['Income', 'Expenses', 'Net'],
    datasets: [
      {
        label: 'Amount ($)',
        data: [
          summary?.totalIncome || 0,
          summary?.totalExpenses || 0,
          summary?.netIncome || 0,
        ],
        backgroundColor: ['#4CAF50', '#F44336', '#2196F3'],
        borderWidth: 2,
        borderColor: darkMode ? '#1e293b' : '#ffffff',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: darkMode ? '#cbd5e1' : '#64748b',
          font: {
            size: 12
          }
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading your financial dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard fade-in">
      <div className="page-container">
        <header className="dashboard-header">
          <div className="header-left">
            <h1>AI Budget Planner</h1>
            <p className="auth-subtitle">Smart financial management powered by AI</p>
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
          <Link to="/dashboard" className="nav-link active">
            📊 Dashboard
          </Link>
          <Link to="/budget" className="nav-link">
            💰 Budget
          </Link>
          <Link to="/transactions" className="nav-link">
            💳 Transactions
          </Link>
          <Link to="/ai-recommendations" className="nav-link">
            🤖 AI Advisor
          </Link>
        </nav>

        <div className="summary-cards">
          <div className="summary-card income">
            <h3>Total Income</h3>
            <div className="summary-amount">
              ${summary?.totalIncome?.toFixed(2) || '0.00'}
            </div>
            <div className="summary-trend trend-up">
              ↑ Stable
            </div>
          </div>
          
          <div className="summary-card expense">
            <h3>Total Expenses</h3>
            <div className="summary-amount">
              ${summary?.totalExpenses?.toFixed(2) || '0.00'}
            </div>
            <div className="summary-trend trend-down">
              ↓ Managed
            </div>
          </div>
          
          <div className="summary-card">
            <h3>Net Income</h3>
            <div className={`summary-amount ${summary?.netIncome >= 0 ? 'income' : 'expense'}`}>
              ${summary?.netIncome?.toFixed(2) || '0.00'}
            </div>
            <div className={`summary-trend ${summary?.netIncome >= 0 ? 'trend-up' : 'trend-down'}`}>
              {summary?.netIncome >= 0 ? '↑ Positive' : '↓ Negative'}
            </div>
          </div>
        </div>

        <div className="charts-section">
          <div className="chart-container">
            <div className="chart-header">
              <h3>Expense Distribution</h3>
            </div>
            <div style={{ height: '300px' }}>
              <Doughnut data={expenseData} options={chartOptions} />
            </div>
          </div>
          
          <div className="chart-container">
            <div className="chart-header">
              <h3>Monthly Overview</h3>
            </div>
            <div style={{ height: '300px' }}>
              <Bar data={monthlyData} options={chartOptions} />
            </div>
          </div>
        </div>

        <div className="budget-summary">
          <div className="section-header">
            <h2>Budget Summary</h2>
            <Link to="/budget" className="btn btn-secondary">
              Manage Budgets
            </Link>
          </div>

          {summary?.budgetSummary?.length > 0 ? (
            <div className="budget-grid">
              {summary.budgetSummary.map((item, index) => (
                <div key={index} className="budget-item slide-up">
                  <div className="budget-category">
                    <div className="category-icon">
                      {item.category.charAt(0)}
                    </div>
                    {item.category}
                  </div>
                  <div className="budget-amount">
                    ${item.budgeted.toFixed(2)}
                  </div>
                  <div className="budget-progress">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{
                          width: `${Math.min((item.spent / item.budgeted) * 100, 100)}%`,
                          background: item.spent > item.budgeted ? 
                            'var(--danger-gradient)' : 
                            'var(--success-gradient)'
                        }}
                      ></div>
                    </div>
                    <div className="progress-text">
                      ${item.spent.toFixed(2)} / ${item.budgeted.toFixed(2)}
                    </div>
                  </div>
                  <div className={`budget-amount ${item.remaining < 0 ? 'expense' : 'income'}`}>
                    ${item.remaining.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">💰</div>
              <h3>No budgets set yet</h3>
              <p>Create your first budget to start tracking your finances effectively.</p>
              <Link to="/budget" className="btn btn-primary">
                Create Your First Budget
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;