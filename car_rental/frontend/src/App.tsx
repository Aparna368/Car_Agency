// Main Application Shell
// SDE Web Assignment

import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { AgencyDashboard } from './pages/AgencyDashboard';
import type { User } from './api/types';

function App() {
  const [page, setPage] = useState<'home' | 'login' | 'register' | 'dashboard'>('home');
  const [user, setUser] = useState<User | null>(null);

  // Load session persistence on mount
  useEffect(() => {
    const savedUser = sessionStorage.getItem('cr_session');
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        
        // If they are an agency and saved page is dashboard, keep them there
        const hash = window.location.hash.replace('#', '');
        if (hash === 'dashboard' && parsedUser.role === 'agency') {
          setPage('dashboard');
        }
      } catch (e) {
        sessionStorage.removeItem('cr_session');
      }
    }
  }, []);

  // Update hash routing for visual feedback
  useEffect(() => {
    window.location.hash = page;
  }, [page]);

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    sessionStorage.setItem('cr_session', JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    sessionStorage.removeItem('cr_session');
    localStorage.removeItem('token');
    setPage('home');
  };

  return (
    <div className="app-container" id="app-container">
      {/* Shell Navigation Header */}
      <Navbar 
        currentPage={page} 
        setPage={setPage} 
        user={user} 
        onLogout={handleLogout} 
      />

      {/* Main Routed Page Content */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }} id="app-main">
        {page === 'home' && (
          <Home user={user} setPage={setPage} />
        )}
        {page === 'login' && (
          <Login setPage={setPage} onLoginSuccess={handleLoginSuccess} />
        )}
        {page === 'register' && (
          <Register setPage={setPage} />
        )}
        {page === 'dashboard' && (
          <AgencyDashboard user={user} setPage={setPage} />
        )}
      </main>

      {/* Shell Footer */}
      <footer className="footer" id="app-footer">
        <div style={{ maxWidth: '1300px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <strong>AutoVault Car Rental Services</strong>
          </div>
          <div>
            &copy; {new Date().getFullYear()} AutoVault Portal. Built for SDE Associate Assignment.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
