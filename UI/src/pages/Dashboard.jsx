import React, { useState, useEffect } from 'react';
import * as signalR from '@microsoft/signalr';
import MachineCard from '../components/MachineCard';

const Dashboard = () => {
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Note: For now, pointing directly to localhost:5000 API for development.
  const API_URL = 'http://localhost:5000/api';
  const HUB_URL = 'http://localhost:5000/monitorHub';

  useEffect(() => {
    fetchMachines();
    
    // Setup SignalR Connection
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
    try {
      // Mock data for initial UI presentation
      // (When API is ready and CORS is configured, we switch this to a real fetch)
      const mockData = [
        { id: 1, name: 'Proxmox Master', ipAddress: '192.168.1.10', macAddress: 'AA:BB:CC:DD:EE:01', isOnline: true, icon: '🖥️' },
        { id: 2, name: 'Backup NAS', ipAddress: '192.168.1.15', macAddress: 'AA:BB:CC:DD:EE:02', isOnline: false, icon: '💾' },
        { id: 3, name: 'Home Assistant', ipAddress: '192.168.1.20', macAddress: 'AA:BB:CC:DD:EE:03', isOnline: true, icon: '🏠' }
      ];
      setMachines(mockData);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch machines');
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
  if (error) return <div style={{ color: 'var(--status-offline)' }}>{error}</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Dispositivos</h2>
        <button className="btn btn-primary" onClick={fetchMachines}>
          ↻ Atualizar
        </button>
      </div>

      <div className="grid-dashboard">
        {machines.map((machine) => (
          <MachineCard key={machine.id} machine={machine} onWake={handleWake} />
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
