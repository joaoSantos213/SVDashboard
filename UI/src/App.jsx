import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';

function App() {
  return (
    <BrowserRouter>
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', background: 'linear-gradient(to right, #60a5fa, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
            Network Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)', margin: 0, marginTop: '0.5rem' }}>Proxmox Monitor & Wake-on-LAN</p>
        </div>
        <nav style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/" className="btn btn-primary" style={{ textDecoration: 'none' }}>Dashboard</Link>
          <Link to="/settings" className="btn" style={{ textDecoration: 'none', border: '1px solid var(--glass-border)', color: 'var(--text-main)' }}>Configurações</Link>
        </nav>
      </header>
      
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
