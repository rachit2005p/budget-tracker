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
    labels: ['Spent', 'Remaining'],
    datasets: [
      {
        label: 'Budget Overview',
        data: summary?.tripSummary ? [
          summary.tripSummary.spent,
          Math.max(0, summary.tripSummary.totalBudget - summary.tripSummary.spent)
        ] : [0, 0],
        backgroundColor: [
          '#FF6384', '#4BC0C0'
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
            📊 Overview
          </Link>
          <Link to="/budget" className="nav-link">
            💰 Budget
          </Link>
          <Link to="/transactions" className="nav-link">
            🏨 Expenses
          </Link>
          <Link to="/ai-recommendations" className="nav-link">
            🎯 Tips
          </Link>
          <button onClick={() => window.history.back()} className="nav-link back-btn">
            ← Back
          </button>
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
              <h3>Budget Breakdown</h3>
            </div>
            <div style={{ height: '300px' }}>
              <Doughnut data={expenseData} options={chartOptions} />
            </div>
          </div>

          <div className="chart-container">
            <div className="chart-header">
              <h3>Financial Overview</h3>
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
              Manage Budget
            </Link>
          </div>

          {summary?.tripSummary ? (
            <div className="budget-overview">
              <div className="feature-card slide-up">
                <div className="budget-header">
                  <h3>Your Budget</h3>
                  <div className={`status-badge ${summary.tripSummary.isActive ? 'active' : 'inactive'}`}>
                    {summary.tripSummary.isActive ? 'Active' : 'Inactive'}
                  </div>
                </div>

                <div className="budget-details">
                  <div className="budget-metric">
                    <span className="label">Total Budget:</span>
                    <span className="value">${summary.tripSummary.totalBudget.toFixed(2)}</span>
                  </div>

                  <div className="budget-metric">
                    <span className="label">Spent:</span>
                    <span className="value">${summary.tripSummary.spent.toFixed(2)}</span>
                  </div>

                  <div className="budget-metric">
                    <span className="label">Remaining:</span>
                    <span className={`value ${summary.tripSummary.totalBudget - summary.tripSummary.spent >= 0 ? 'income' : 'expense'}`}>
                      ${(summary.tripSummary.totalBudget - summary.tripSummary.spent).toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min((summary.tripSummary.spent / summary.tripSummary.totalBudget) * 100, 100)}%`,
                      background: summary.tripSummary.spent > summary.tripSummary.totalBudget ?
                        'var(--danger-gradient)' :
                        summary.tripSummary.spent > summary.tripSummary.totalBudget * 0.8 ?
                        'var(--warning-gradient)' :
                        'var(--success-gradient)'
                    }}
                  ></div>
                </div>

                <div className="progress-text">
                  {Math.round((summary.tripSummary.spent / summary.tripSummary.totalBudget) * 100)}% of budget used
                </div>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">💰</div>
              <h3>No budget set yet</h3>
              <p>Set your total budget to start tracking your expenses.</p>
              <Link to="/budget" className="btn btn-primary">
                Set Budget
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;