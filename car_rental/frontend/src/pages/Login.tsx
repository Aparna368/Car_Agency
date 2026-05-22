// Login Page
// SDE Web Assignment

import React, { useState } from 'react';
import { ApiClient } from '../api/client';
import type { User } from '../api/types';

interface LoginProps {
  setPage: (page: 'home' | 'login' | 'register' | 'dashboard') => void;
  onLoginSuccess: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ setPage, onLoginSuccess }) => {
  const [loginTerm, setLoginTerm] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!loginTerm.trim() || !password) {
      setError('Both username/email and password are required.');
      return;
    }

    setLoading(true);
    try {
      const response = await ApiClient.login(loginTerm.trim(), password);
      onLoginSuccess(response.user);
      
      // Dynamic redirection based on role
      if (response.user.role === 'agency') {
        setPage('dashboard');
      } else {
        setPage('home');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-center" style={{ flex: 1, padding: '2rem 1rem' }}>
      <div className="glass-container" id="login-container" style={{ margin: 'auto' }}>
        <h2 className="text-center" style={{ marginBottom: '0.5rem', fontWeight: 800, fontSize: '1.8rem' }}>
          Welcome Back
        </h2>
        <p className="text-center" style={{ color: 'hsl(var(--text-muted))', marginBottom: '2rem', fontSize: '0.92rem' }}>
          Log in to manage your bookings or listing details.
        </p>

        {error && (
          <div className="alert alert-error" id="login-error">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} id="login-form">
          <div className="form-group">
            <label className="form-label" htmlFor="login-term">
              Username or Email
            </label>
            <input 
              type="text" 
              className="form-control" 
              id="login-term"
              placeholder="e.g. john_customer or agency@premiumcars.com"
              value={loginTerm}
              onChange={(e) => setLoginTerm(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">
              Password
            </label>
            <input 
              type="password" 
              className="form-control" 
              id="login-password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={loading}
            id="login-submit-btn"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center" style={{ marginTop: '2rem', fontSize: '0.9rem', color: 'hsl(var(--text-muted))' }}>
          Don't have an account?{' '}
          <a href="#register" onClick={(e) => { e.preventDefault(); setPage('register'); }} id="link-signup">
            Register Here
          </a>
        </p>
      </div>
    </div>
  );
};
