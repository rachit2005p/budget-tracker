// frontend/src/App.jsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Budget from './components/Budget';
import Transactions from './components/Transactions';
import AIRecommendations from './components/AIRecommendations';
import './App.css';

if (import.meta.env.VITE_API_URL) {
  axios.defaults.baseURL = import.meta.env.VITE_API_URL;
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark-mode');
    }
  }, [darkMode]);

  const login = (userData, token) => {
    setUser(userData);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading AI Budget Planner...</p>
      </div>
    );
  }

  return (
    <div className={`App ${darkMode ? 'dark' : 'light'}`}>
      <Router>
        <Routes>
          <Route 
            path="/login" 
            element={!user ? <Login onLogin={login} darkMode={darkMode} /> : <Navigate to="/dashboard" />} 
          />
          <Route 
            path="/register" 
            element={!user ? <Register onLogin={login} darkMode={darkMode} /> : <Navigate to="/dashboard" />} 
          />
          <Route 
            path="/dashboard" 
            element={user ? <Dashboard user={user} onLogout={logout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/budget" 
            element={user ? <Budget user={user} onLogout={logout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/transactions" 
            element={user ? <Transactions user={user} onLogout={logout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/ai-recommendations" 
            element={user ? <AIRecommendations user={user} onLogout={logout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/" 
            element={<Navigate to={user ? "/dashboard" : "/login"} />} 
          />
        </Routes>
      </Router>
    </div>
  );
}

export default App;