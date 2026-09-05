import React from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import UpnpReadings from './pages/UpnpReadings';

function App() {
  const getNavStyle = ({ isActive }) => ({
    textDecoration: 'none',
    border: isActive ? '1px solid transparent' : '1px solid var(--glass-border)',
    color: isActive ? '#fff' : 'var(--text-main)'
  });

  const getNavClass = ({ isActive }) => isActive ? "btn btn-primary" : "btn";

  return (
    <BrowserRouter>
      <header style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid #1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', color: '#e2e8f0', margin: 0 }}>
            Network Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)', margin: 0, marginTop: '0.5rem' }}>Gestão e Monitorização da Rede Local</p>
        </div>
        <nav style={{ display: 'flex', gap: '1rem' }}>
          <NavLink to="/" className={getNavClass} style={getNavStyle}>Dashboard</NavLink>
          <NavLink to="/traffic" className={getNavClass} style={getNavStyle}>Tráfego de Internet</NavLink>
          <NavLink to="/settings" className={getNavClass} style={getNavStyle}>Configurações</NavLink>
        </nav>
      </header>
      
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/traffic" element={<UpnpReadings />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>

    </BrowserRouter>
  );
}

export default App;
