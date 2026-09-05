import React, { useState, useEffect } from 'react';
import * as signalR from '@microsoft/signalr';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Activity, Download, Upload, CalendarDays, ChevronDown, ChevronUp, History, Loader2, Globe, Wifi } from 'lucide-react';

const UpnpReadings = () => {
  const [historyStats, setHistoryStats] = useState([]);
  const [liveTraffic, setLiveTraffic] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [latency, setLatency] = useState(null);
  
  const API_URL = 'http://localhost:5000/api';
  const HUB_URL = 'http://localhost:5000/monitorHub';

  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatToGB = (bytes) => {
    if (!bytes || isNaN(bytes)) return 0;
    return Number((bytes / (1024 ** 3)).toFixed(2));
  };

  useEffect(() => {
    fetchHistoryStats();
    fetchPing();
    
    // Refresh ping every 10 seconds
    const pingInterval = setInterval(fetchPing, 10000);

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL)
      .withAutomaticReconnect()
      .build();

    connection.on('TrafficUpdated', (data) => {
      setLiveTraffic(data);
      fetchHistoryStats(); 
    });

    connection.start().catch(err => console.error('SignalR UPnP Error: ', err));

    return () => {
      clearInterval(pingInterval);
      connection.stop();
    };
  }, []);

  const fetchHistoryStats = async () => {
    try {
      const response = await fetch(`${API_URL}/traffic/daily`);
      if (response.ok) {
        const data = await response.json();
        setHistoryStats(data);
      }
    } catch (err) {
      console.error('Falha ao obter histórico', err);
    }
  };

  const fetchPing = async () => {
    try {
      const response = await fetch(`${API_URL}/traffic/ping`);
      if (response.ok) {
        const data = await response.json();
        setLatency(data.latency);
      }
    } catch (err) {
      // ignore silently to not spam logs
    }
  };

  // Soma o total do mês atual a partir dos dados diários
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();
  
  const currentMonthData = historyStats.filter(s => s.month === currentMonth && s.year === currentYear);
  const currentMonthTotal = {
    download: currentMonthData.reduce((acc, curr) => acc + curr.download, 0),
    upload: currentMonthData.reduce((acc, curr) => acc + curr.upload, 0)
  };
  
  const chartData = [...historyStats].reverse().map(s => ({
     name: `${s.day}/${s.month}`,
     Download: formatToGB(s.download),
     Upload: formatToGB(s.upload),
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: '#0f172a', border: '1px solid #1e293b', padding: '10px', borderRadius: '8px', color: '#fff', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)' }}>
          <p style={{ margin: '0 0 5px 0', fontWeight: 'bold' }}>{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.stroke || entry.color, margin: 0, fontSize: '14px' }}>
              {entry.name}: {entry.value} GB
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
          <Activity size={28} color="#60a5fa" />
          Tráfego de Internet
        </h2>
        {latency !== null && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#0f172a', border: '1px solid #1e293b', padding: '0.5rem 1rem', borderRadius: '20px', color: '#10b981', fontWeight: 'bold', fontSize: '0.9rem' }}>
            <Wifi size={16} /> Latência: {latency} ms
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* Cartão de Tráfego em Tempo Real */}
        <div className="glass-card" style={{ position: 'relative', overflow: 'hidden' }}>
          <Activity size={120} color="#60a5fa" style={{ position: 'absolute', right: '-20px', bottom: '-20px', opacity: 0.02 }} />
          <h3 style={{ margin: '0 0 1rem 0', color: '#60a5fa', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={20} /> Atividade Atual (Último minuto)
          </h3>
          {liveTraffic ? (
            <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-end' }}>
              <div>
                <strong style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem', fontSize: '0.875rem' }}>Download</strong> 
                <span style={{ fontSize: '2.2rem', color: '#f8fafc', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Download size={24} color="#34d399" /> +{formatBytes(liveTraffic.downloadBytesDelta)}
                </span>
              </div>
              <div>
                <strong style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem', fontSize: '0.875rem' }}>Upload</strong> 
                <span style={{ fontSize: '2.2rem', color: '#f8fafc', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Upload size={24} color="#a78bfa" /> +{formatBytes(liveTraffic.uploadBytesDelta)}
                </span>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)', fontStyle: 'italic', height: '60px' }}>
              <Loader2 size={20} className="spinner" style={{ animation: 'spin 2s linear infinite' }} />
              A aguardar dados do router...
              <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
            </div>
          )}
        </div>

        {/* Cartão do Mês Atual */}
        <div className="glass-card" style={{ position: 'relative', overflow: 'hidden' }}>
          <Globe size={120} color="#a78bfa" style={{ position: 'absolute', right: '-20px', bottom: '-20px', opacity: 0.02 }} />
          <h3 style={{ margin: '0 0 1rem 0', color: '#a78bfa', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CalendarDays size={20} /> Consumo Mês Atual
          </h3>
          <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-end' }}>
            <div>
              <strong style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem', fontSize: '0.875rem' }}>Total Download</strong> 
              <span style={{ fontSize: '2.2rem', color: '#f8fafc', fontWeight: 'bold', lineHeight: '1.2', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Download size={20} color="#34d399" />
                {formatBytes(currentMonthTotal.download)}
              </span>
            </div>
            <div>
              <strong style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem', fontSize: '0.875rem' }}>Total Upload</strong> 
              <span style={{ fontSize: '2.2rem', color: '#f8fafc', fontWeight: 'bold', lineHeight: '1.2', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Upload size={20} color="#a78bfa" />
                {formatBytes(currentMonthTotal.upload)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Botão de Histórico (Acordeão) */}
      <button 
        onClick={() => setShowHistory(!showHistory)}
        className="glass-card"
        style={{
          width: '100%',
          padding: '1rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          color: 'var(--text-main)',
          fontSize: '1.2rem',
          cursor: 'pointer',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <History size={24} color="#a78bfa" />
          Histórico Diário & Comparação
        </span>
        {showHistory ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
      </button>

      {/* Área Expandível de Histórico */}
      {showHistory && (
        <div className="glass-card" style={{ marginTop: '1.5rem', padding: '1.5rem' }}>
          {historyStats.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>Não existem dados suficientes para o histórico.</p>
          ) : (
            <>
              {/* Gráfico Visual (AreaChart) */}
              <div style={{ height: '300px', width: '100%', marginBottom: '2rem' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 20, right: 0, left: 0, bottom: 5 }}>
                    <defs>
                      <linearGradient id="colorDown" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#34d399" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#34d399" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorUp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#a78bfa" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#94a3b8' }} />
                    <YAxis stroke="#64748b" tickFormatter={(v) => `${v}GB`} tick={{ fill: '#94a3b8' }} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                    <Area type="monotone" dataKey="Download" stroke="#34d399" strokeWidth={2} fillOpacity={1} fill="url(#colorDown)" />
                    <Area type="monotone" dataKey="Upload" stroke="#a78bfa" strokeWidth={2} fillOpacity={1} fill="url(#colorUp)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Tabela de Valores Absolutos */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {historyStats.map((stat, idx) => (
                  <div key={idx} style={{ 
                    background: 'var(--bg-dark)', 
                    border: '1px solid var(--glass-border)', 
                    padding: '1rem', 
                    borderRadius: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <h4 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-main)', width: '100px' }}>
                      {stat.day}/{stat.month}/{stat.year}
                    </h4>
                    <div style={{ display: 'flex', gap: '2rem', flex: 1, justifyContent: 'flex-end' }}>
                      <div style={{ color: '#34d399', width: '150px', textAlign: 'right' }}>
                        ↓ {formatBytes(stat.download)}
                      </div>
                      <div style={{ color: '#a78bfa', width: '150px', textAlign: 'right' }}>
                        ↑ {formatBytes(stat.upload)}
                      </div>
                      <div style={{ fontWeight: 'bold', width: '150px', textAlign: 'right' }}>
                        Σ {formatBytes(stat.download + stat.upload)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

    </div>
  );
};

export default UpnpReadings;
