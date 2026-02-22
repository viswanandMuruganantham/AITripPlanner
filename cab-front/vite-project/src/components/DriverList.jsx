import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function DriverList() {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDrivers = async () => {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      setError('Admin authentication required');
      setLoading(false);
      return;
    }

    try {
      const res = await axios.get('http://localhost:8080/api/admin/drivers', {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setDrivers(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch drivers');
    } finally {
      setLoading(false);
    }
  };

  const freeDriver = async (driverId) => {
    if (!window.confirm('Are you sure you want to free this driver?')) return;

    const adminToken = localStorage.getItem('adminToken');
    try {
      await axios.put(`http://localhost:8080/api/admin/drivers/${driverId}/free`, {}, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      fetchDrivers(); // Refresh the list
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to free driver');
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  if (loading) return <div>Loading drivers...</div>;
  if (error) return <div style={{ color: 'red' }}>{error}</div>;

  return (
    <div style={{
      backgroundColor: '#ffffff',
      border: '1px solid #e1e5e9',
      borderRadius: 12,
      padding: 30,
      boxShadow: '0 2px 12px rgba(0, 0, 0, 0.05)'
    }}>
      <div style={{ marginBottom: 25 }}>
        <h3 style={{ color: '#2c3e50', margin: 0, fontSize: '20px', fontWeight: '600' }}>
          🚗 All Drivers ({drivers.length})
        </h3>
        <p style={{ color: '#7f8c8d', margin: '5px 0 0 0', fontSize: '14px' }}>
          Manage driver availability and view their details
        </p>
      </div>

      {drivers.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: 40,
          color: '#7f8c8d',
          backgroundColor: '#f8f9fa',
          borderRadius: 8,
          border: '2px dashed #dee2e6'
        }}>
          <div style={{ fontSize: '48px', marginBottom: 15 }}>🚫</div>
          <p style={{ fontSize: '16px', margin: 0 }}>No drivers found in the system.</p>
          <p style={{ fontSize: '14px', margin: '10px 0 0 0' }}>Add drivers using the form above.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 15 }}>
          {drivers.map(driver => (
            <div key={driver.id} style={{
              padding: 20,
              backgroundColor: '#ffffff',
              border: '1px solid #e1e5e9',
              borderRadius: 10,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              transition: 'all 0.3s ease',
              boxShadow: '0 1px 6px rgba(0, 0, 0, 0.05)'
            }}
            onMouseOver={(e) => {
              e.target.style.borderColor = '#3498db';
              e.target.style.boxShadow = '0 2px 12px rgba(52, 152, 219, 0.15)';
            }}
            onMouseOut={(e) => {
              e.target.style.borderColor = '#e1e5e9';
              e.target.style.boxShadow = '0 1px 6px rgba(0, 0, 0, 0.05)';
            }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{
                    fontSize: '18px',
                    fontWeight: '600',
                    color: '#2c3e50',
                    marginRight: 10
                  }}>
                    👤 {driver.name}
                  </span>
                  <span style={{
                    backgroundColor: driver.available ? '#27ae60' : '#e74c3c',
                    color: 'white',
                    padding: '4px 12px',
                    borderRadius: 20,
                    fontSize: '12px',
                    fontWeight: '500'
                  }}>
                    {driver.available ? '🟢 Available' : '🔴 Busy'}
                  </span>
                </div>

                <div style={{ color: '#34495e', fontSize: '16px', marginBottom: 5 }}>
                  🚙 <strong>{driver.vehicle}</strong>
                </div>

                <div style={{ color: '#7f8c8d', fontSize: '14px' }}>
                  📍 Location: {driver.latitude?.toFixed(4)}, {driver.longitude?.toFixed(4)}
                </div>
              </div>

              <button
                onClick={() => freeDriver(driver.id)}
                disabled={driver.available}
                style={{
                  padding: '12px 20px',
                  backgroundColor: driver.available ? '#95a5a6' : '#f39c12',
                  color: 'white',
                  border: 'none',
                  borderRadius: 8,
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: driver.available ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: driver.available ? 'none' : '0 2px 8px rgba(243, 156, 18, 0.3)'
                }}
                onMouseOver={(e) => {
                  if (!driver.available) {
                    e.target.style.backgroundColor = '#e67e22';
                    e.target.style.transform = 'translateY(-1px)';
                  }
                }}
                onMouseOut={(e) => {
                  if (!driver.available) {
                    e.target.style.backgroundColor = '#f39c12';
                    e.target.style.transform = 'translateY(0)';
                  }
                }}
              >
                {driver.available ? '✅ Already Free' : '🔓 Free Driver'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
