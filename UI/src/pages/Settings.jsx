import React, { useState, useEffect } from 'react';

const Settings = () => {
  const [machines, setMachines] = useState([]);
  const [formData, setFormData] = useState({ name: '', ipAddress: '', macAddress: '', icon: '' });
  const [loading, setLoading] = useState(true);

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    fetchMachines();
  }, []);

  const fetchMachines = async () => {
    try {
      const response = await fetch(`${API_URL}/machines`);
      if (response.ok) {
        const data = await response.json();
        setMachines(data);
      }
    } catch (err) {
      console.error('Error fetching machines:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddMachine = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/machines`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        setFormData({ name: '', ipAddress: '', macAddress: '', icon: '' });
        fetchMachines();
      }
    } catch (err) {
      console.error('Failed to add machine', err);
    }
  };

  const handleDeleteMachine = async (id) => {
    if (!window.confirm('Tens a certeza que queres apagar esta máquina?')) return;
    try {
      await fetch(`${API_URL}/machines/${id}`, { method: 'DELETE' });
      fetchMachines();
    } catch (err) {
      console.error('Failed to delete machine', err);
    }
  };

  if (loading) return <div>A carregar definições...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Definições de Dispositivos</h2>
      </div>

      <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        
        {/* Formulário de adição */}
        <div className="glass-card" style={{ height: 'fit-content' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Adicionar Máquina</h3>
          <form onSubmit={handleAddMachine} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Nome</label>
              <input required name="name" value={formData.name} onChange={handleChange} placeholder="Ex: Proxmox Node 1" style={inputStyle} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>IP Address</label>
              <input required name="ipAddress" value={formData.ipAddress} onChange={handleChange} placeholder="Ex: 192.168.1.10" style={inputStyle} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>MAC Address (WOL)</label>
              <input name="macAddress" value={formData.macAddress} onChange={handleChange} placeholder="Ex: AA:BB:CC:DD:EE:01 (Opcional)" style={inputStyle} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Ícone (Emoji)</label>
              <input name="icon" value={formData.icon} onChange={handleChange} placeholder="Ex: 🖥️" style={inputStyle} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>Guardar Dispositivo</button>
          </form>
        </div>

        {/* Lista de Máquinas */}
        <div className="glass-card">
          <h3 style={{ marginBottom: '1.5rem' }}>Máquinas Guardadas</h3>
          {machines.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>Nenhuma máquina adicionada. Usa o formulário ao lado.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {machines.map(m => (
                <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
                  <div>
                    <strong>{m.icon} {m.name}</strong>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>IP: {m.ipAddress} | MAC: {m.macAddress}</div>
                  </div>
                  <button type="button" className="btn" style={{ backgroundColor: 'transparent', color: 'var(--status-offline)', border: '1px solid var(--status-offline)' }} onClick={() => handleDeleteMachine(m.id)}>
                    Remover
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const inputStyle = {
  width: '100%',
  padding: '0.75rem',
  borderRadius: '8px',
  border: '1px solid var(--glass-border)',
  background: 'rgba(0,0,0,0.2)',
  color: 'white',
  outline: 'none'
};

export default Settings;
