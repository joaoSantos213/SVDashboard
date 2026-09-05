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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <h3 style={{ fontSize: '1.6rem', margin: 0, lineHeight: 1.2 }}>
          {machine.icon && <span style={{ marginRight: '0.5rem' }}>{machine.icon}</span>}
          {machine.name}
        </h3>
      </div>
      
      <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
        <p><strong>IP:</strong> <span style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{machine.ipAddress || 'Não configurado'}</span></p>
        <p><strong>MAC:</strong> <span style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{machine.macAddress || 'Desconhecido'}</span></p>
      </div>

      <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.95rem', fontWeight: '500' }}>
          <span className={`status-dot ${machine.isOnline ? 'status-online' : 'status-offline'}`} title={machine.isOnline ? 'Online' : 'Offline'} />
          {machine.isOnline ? (
            <span style={{ color: 'var(--status-online)' }}>Online</span>
          ) : (
            <span style={{ color: 'var(--text-muted)' }}>Desligado</span>
          )}
        </div>
        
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
