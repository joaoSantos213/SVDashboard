import React, { useState } from 'react';

const MachineCard = ({ machine, onWake }) => {
  const [isWaking, setIsWaking] = useState(false);

  const handleWake = async () => {
    setIsWaking(true);
    await onWake(machine.id);
    setTimeout(() => setIsWaking(false), 2000); // Visual feedback reset
  };

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '1.25rem', margin: 0 }}>
          {machine.icon && <span style={{ marginRight: '0.5rem' }}>{machine.icon}</span>}
          {machine.name}
        </h3>
        <span className={`status-dot ${machine.isOnline ? 'status-online' : 'status-offline'}`} title={machine.isOnline ? 'Online' : 'Offline'} />
      </div>
      
      <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
        <p><strong>IP:</strong> {machine.ipAddress}</p>
        <p><strong>MAC:</strong> {machine.macAddress}</p>
      </div>

      <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.875rem' }}>
          {machine.isOnline ? (
            <span style={{ color: 'var(--status-online)' }}>Serviços Ativos</span>
          ) : (
            <span style={{ color: 'var(--status-offline)' }}>Desligado</span>
          )}
        </span>
        
        {!machine.isOnline && (
          <button className="btn btn-wol" onClick={handleWake} disabled={isWaking}>
            {isWaking ? 'A enviar...' : 'Ligar (WOL)'}
          </button>
        )}
      </div>
    </div>
  );
};

export default MachineCard;
