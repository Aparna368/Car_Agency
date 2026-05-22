// Registration Page
// SDE Web Assignment

import React, { useState } from 'react';
import { ApiClient } from '../api/client';

interface RegisterProps {
  setPage: (page: 'home' | 'login' | 'register' | 'dashboard') => void;
}

export const Register: React.FC<RegisterProps> = ({ setPage }) => {
  const [role, setRole] = useState<'customer' | 'agency'>('customer');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Initial validations
    if (!username.trim() || !email.trim() || !password || !confirmPassword) {
      setError('All fields are required.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      const response = await ApiClient.register(
        username.trim(),
        email.trim(),
        password,
        role
      );
      setSuccess(`${response.message || 'Registration successful!'} Redirecting to login...`);
      
      // Auto redirect to login after 2 seconds
      setTimeout(() => {
        setPage('login');
      }, 2000);

      // Reset form
      setUsername('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setError(err.message || 'An error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-center" style={{ flex: 1, padding: '2rem 1rem' }}>
      <div className="glass-container" id="register-container" style={{ margin: 'auto' }}>
        <h2 className="text-center" style={{ marginBottom: '0.5rem', fontWeight: 800, fontSize: '1.8rem' }}>
          Join AutoVault
        </h2>
        <p className="text-center" style={{ color: 'hsl(var(--text-muted))', marginBottom: '2rem', fontSize: '0.92rem' }}>
          Rent premium cars or list your agency vehicles today.
        </p>

        {/* Tab to select registration type */}
        <div className="tab-container" id="register-tabs">
          <button 
            type="button"
            className={`tab-btn ${role === 'customer' ? 'active' : ''}`}
            onClick={() => { setRole('customer'); setError(null); }}
            id="register-tab-customer"
          >
            Customer Account
          </button>
          <button 
            type="button"
            className={`tab-btn ${role === 'agency' ? 'active' : ''}`}
            onClick={() => { setRole('agency'); setError(null); }}
            id="register-tab-agency"
          >
            Rental Agency
          </button>
        </div>

        {error && (
          <div className="alert alert-error" id="register-error">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="alert alert-success" id="register-success">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} id="register-form">
          <div className="form-group">
            <label className="form-label" htmlFor="reg-username">
              {role === 'agency' ? 'Agency Name' : 'Username'}
            </label>
            <input 
              type="text" 
              className="form-control" 
              id="reg-username"
              placeholder={role === 'agency' ? 'e.g. Paramount Rentals' : 'e.g. johndoe'}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">
              {role === 'agency' ? 'Business Email' : 'Email Address'}
            </label>
            <input 
              type="email" 
              className="form-control" 
              id="reg-email"
              placeholder="e.g. contact@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">
              Password
            </label>
            <input 
              type="password" 
              className="form-control" 
              id="reg-password"
              placeholder="Min. 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-confirm">
              Confirm Password
            </label>
            <input 
              type="password" 
              className="form-control" 
              id="reg-confirm"
              placeholder="Verify password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={loading}
            id="register-submit-btn"
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p className="text-center" style={{ marginTop: '2rem', fontSize: '0.9rem', color: 'hsl(var(--text-muted))' }}>
          Already have an account?{' '}
          <a href="#login" onClick={(e) => { e.preventDefault(); setPage('login'); }} id="link-signin">
            Sign In
          </a>
        </p>
      </div>
    </div>
  );
};
