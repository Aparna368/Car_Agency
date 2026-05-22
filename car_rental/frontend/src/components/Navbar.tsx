// Navbar Component
// SDE Web Assignment

import React from 'react';
import type { User } from '../api/types';

interface NavbarProps {
  currentPage: 'home' | 'login' | 'register' | 'dashboard';
  setPage: (page: 'home' | 'login' | 'register' | 'dashboard') => void;
  user: User | null;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, setPage, user, onLogout }) => {
  return (
    <nav className="navbar" id="app-navbar">
      <div className="brand" style={{ cursor: 'pointer' }} onClick={() => setPage('home')}>
        <svg 
          width="28" 
          height="28" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="url(#neon-grad)" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round"
          style={{ filter: 'drop-shadow(0 0 4px hsl(265 89% 62% / 0.4))' }}
        >
          <defs>
            <linearGradient id="neon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="hsl(265, 89%, 62%)" />
              <stop offset="100%" stopColor="hsl(160, 84%, 39%)" />
            </linearGradient>
          </defs>
          <rect x="1" width="22" height="12" rx="2" y="10"/>
          <path d="M5 10V6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v4" />
          <circle cx="6" cy="16" r="2" />
          <circle cx="18" cy="16" r="2" />
        </svg>
        <span>AutoVault</span>
      </div>

      <ul className="nav-links">
        <li>
          <a 
            href="#home" 
            className={`nav-link ${currentPage === 'home' ? 'active' : ''}`}
            onClick={(e) => { e.preventDefault(); setPage('home'); }}
            id="nav-home"
          >
            Available Cars
          </a>
        </li>
        {user && user.role === 'agency' && (
          <li>
            <a 
              href="#dashboard" 
              className={`nav-link ${currentPage === 'dashboard' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); setPage('dashboard'); }}
              id="nav-dashboard"
            >
              Agency Dashboard
            </a>
          </li>
        )}
        {!user ? (
          <>
            <li>
              <a 
                href="#login" 
                className={`nav-link ${currentPage === 'login' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); setPage('login'); }}
                id="nav-login"
              >
                Sign In
              </a>
            </li>
            <li>
              <button 
                className="btn btn-primary btn-sm" 
                onClick={() => setPage('register')}
                id="nav-register-btn"
              >
                Register
              </button>
            </li>
          </>
        ) : (
          <li style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div className="user-badge" id="nav-user-badge">
              <span className="badge-role-avatar" style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: user.role === 'agency' ? 'hsl(265 89% 62%)' : 'hsl(160 84% 39%)',
                boxShadow: user.role === 'agency' ? '0 0 6px hsl(265 89% 62%)' : '0 0 6px hsl(160 84% 39%)'
              }}></span>
              <strong>{user.username}</strong>
              <span className={`badge-role ${user.role}`}>
                {user.role}
              </span>
            </div>
            <button 
              className="btn btn-outline btn-sm" 
              onClick={onLogout}
              id="nav-logout-btn"
            >
              Sign Out
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
};
