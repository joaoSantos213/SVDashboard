import React, { useState, useEffect } from 'react';
import * as signalR from '@microsoft/signalr';
import MachineCard from '../components/MachineCard';

const Dashboard = () => {
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_URL = 'http://localhost:5000/api';
  const HUB_URL = 'http://localhost:5000/monitorHub';

  useEffect(() => {
    fetchMachines();
    
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL)
      .withAutomaticReconnect()
      .build();

    connection.on('MachineStatusChanged', (updatedMachine) => {
      setMachines((prevMachines) => 
        prevMachines.map(m => m.id === updatedMachine.id ? { ...m, ...updatedMachine } : m)
      );
    });

    connection.start().catch(err => console.error('SignalR Connection Error: ', err));

    return () => {
      connection.stop();
    };
  }, []);

  const fetchMachines = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/machines`);
      if (response.ok) {
        const data = await response.json();
        setMachines(data);
        setError(null);
      } else {
        setError('Falha ao obter máquinas do backend.');
      }
    } catch (err) {
      console.error(err);
      setError('Erro ao conectar ao Backend. Garante que a API está a correr.');
    } finally {
      setLoading(false);
    }
  };

  const handleWake = async (id) => {
    try {
      await fetch(`${API_URL}/wol/${id}`, { method: 'POST' });
    } catch (err) {
      console.error('Failed to wake machine', err);
    }
  };

  if (loading) return <div>A carregar dashboard...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1rem', borderBottom: '1px solid var(--glass-border)' }}>
        <h2 style={{ margin: 0, fontSize: '1.8rem' }}>Dispositivos</h2>
        <button className="btn btn-primary" onClick={fetchMachines}>
          ↻ Atualizar
        </button>
      </div>
      
      {error && <div style={{ color: 'var(--status-offline)', marginTop: '1rem', padding: '1rem', border: '1px solid var(--status-offline)', borderRadius: '8px' }}>{error}</div>}

      {!error && machines.length === 0 && (
        <p style={{ marginTop: '2rem', color: 'var(--text-muted)' }}>Sem dispositivos. Vai às Definições para adicionar máquinas à rede.</p>
      )}

      <div className="grid-dashboard">
        {machines.map((machine) => (
          <MachineCard key={machine.id} machine={machine} onWake={handleWake} />
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
