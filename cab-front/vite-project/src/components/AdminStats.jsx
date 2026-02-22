import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function AdminStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      setError('Admin authentication required');
      setLoading(false);
      return;
    }

    try {
      const res = await axios.get('http://localhost:8080/api/admin/stats', {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setStats(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) return <div>Loading statistics...</div>;
  if (error) return <div style={{ color: 'red' }}>{error}</div>;
  if (!stats) return <div>No statistics available.</div>;

  return (
    <div style={{
      backgroundColor: '#ffffff',
      border: '1px solid #e1e5e9',
      borderRadius: 12,
      padding: 30,
      boxShadow: '0 2px 12px rgba(0, 0, 0, 0.05)'
    }}>
      <div style={{ marginBottom: 30 }}>
        <h3 style={{ color: '#2c3e50', margin: 0, fontSize: '20px', fontWeight: '600' }}>
          📊 Dashboard Statistics
        </h3>
        <p style={{ color: '#7f8c8d', margin: '5px 0 0 0', fontSize: '14px' }}>
          Real-time overview of your cab service performance
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: 25
      }}>
        <div style={{
          padding: 25,
          backgroundColor: '#e3f2fd',
          borderRadius: 12,
          textAlign: 'center',
          border: '1px solid #bbdefb',
          transition: 'all 0.3s ease',
          position: 'relative',
          overflow: 'hidden'
        }}
        onMouseOver={(e) => {
          e.target.style.transform = 'translateY(-5px)';
          e.target.style.boxShadow = '0 8px 25px rgba(33, 150, 243, 0.2)';
        }}
        onMouseOut={(e) => {
          e.target.style.transform = 'translateY(0)';
          e.target.style.boxShadow = 'none';
        }}
        >
          <div style={{
            position: 'absolute',
            top: '-20px',
            right: '-20px',
            width: '60px',
            height: '60px',
            backgroundColor: 'rgba(33, 150, 243, 0.1)',
            borderRadius: '50%'
          }}></div>
          <div style={{ fontSize: '36px', marginBottom: 10 }}>🚗</div>
          <h4 style={{ color: '#1976d2', margin: '0 0 15px 0', fontSize: '16px', fontWeight: '600' }}>
            Total Drivers
          </h4>
          <div style={{
            fontSize: '3em',
            fontWeight: '700',
            color: '#0d47a1',
            margin: 0
          }}>
            {stats.totalDrivers || 0}
          </div>
        </div>

        <div style={{
          padding: 25,
          backgroundColor: '#e8f5e8',
          borderRadius: 12,
          textAlign: 'center',
          border: '1px solid #c8e6c9',
          transition: 'all 0.3s ease',
          position: 'relative',
          overflow: 'hidden'
        }}
        onMouseOver={(e) => {
          e.target.style.transform = 'translateY(-5px)';
          e.target.style.boxShadow = '0 8px 25px rgba(76, 175, 80, 0.2)';
        }}
        onMouseOut={(e) => {
          e.target.style.transform = 'translateY(0)';
          e.target.style.boxShadow = 'none';
        }}
        >
          <div style={{
            position: 'absolute',
            top: '-20px',
            right: '-20px',
            width: '60px',
            height: '60px',
            backgroundColor: 'rgba(76, 175, 80, 0.1)',
            borderRadius: '50%'
          }}></div>
          <div style={{ fontSize: '36px', marginBottom: 10 }}>🟢</div>
          <h4 style={{ color: '#388e3c', margin: '0 0 15px 0', fontSize: '16px', fontWeight: '600' }}>
            Available Drivers
          </h4>
          <div style={{
            fontSize: '3em',
            fontWeight: '700',
            color: '#1b5e20',
            margin: 0
          }}>
            {stats.availableDrivers || 0}
          </div>
        </div>

        <div style={{
          padding: 25,
          backgroundColor: '#fff3e0',
          borderRadius: 12,
          textAlign: 'center',
          border: '1px solid #ffcc02',
          transition: 'all 0.3s ease',
          position: 'relative',
          overflow: 'hidden'
        }}
        onMouseOver={(e) => {
          e.target.style.transform = 'translateY(-5px)';
          e.target.style.boxShadow = '0 8px 25px rgba(255, 193, 7, 0.2)';
        }}
        onMouseOut={(e) => {
          e.target.style.transform = 'translateY(0)';
          e.target.style.boxShadow = 'none';
        }}
        >
          <div style={{
            position: 'absolute',
            top: '-20px',
            right: '-20px',
            width: '60px',
            height: '60px',
            backgroundColor: 'rgba(255, 193, 7, 0.1)',
            borderRadius: '50%'
          }}></div>
          <div style={{ fontSize: '36px', marginBottom: 10 }}>📈</div>
          <h4 style={{ color: '#f57c00', margin: '0 0 15px 0', fontSize: '16px', fontWeight: '600' }}>
            Total Rides
          </h4>
          <div style={{
            fontSize: '3em',
            fontWeight: '700',
            color: '#e65100',
            margin: 0
          }}>
            {stats.totalRides || 0}
          </div>
        </div>

        <div style={{
          padding: 25,
          backgroundColor: '#fce4ec',
          borderRadius: 12,
          textAlign: 'center',
          border: '1px solid #f8bbd9',
          transition: 'all 0.3s ease',
          position: 'relative',
          overflow: 'hidden'
        }}
        onMouseOver={(e) => {
          e.target.style.transform = 'translateY(-5px)';
          e.target.style.boxShadow = '0 8px 25px rgba(233, 30, 99, 0.2)';
        }}
        onMouseOut={(e) => {
          e.target.style.transform = 'translateY(0)';
          e.target.style.boxShadow = 'none';
        }}
        >
          <div style={{
            position: 'absolute',
            top: '-20px',
            right: '-20px',
            width: '60px',
            height: '60px',
            backgroundColor: 'rgba(233, 30, 99, 0.1)',
            borderRadius: '50%'
          }}></div>
          <div style={{ fontSize: '36px', marginBottom: 10 }}>🏃</div>
          <h4 style={{ color: '#c2185b', margin: '0 0 15px 0', fontSize: '16px', fontWeight: '600' }}>
            Ongoing Rides
          </h4>
          <div style={{
            fontSize: '3em',
            fontWeight: '700',
            color: '#880e4f',
            margin: 0
          }}>
            {stats.ongoingRides || 0}
          </div>
        </div>
      </div>
    </div>
  );
}
