import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AddDriverForm from './AddDriverForm';
import DriverList from './DriverList';
import AdminStats from './AdminStats';

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('drivers');
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminRole');
    navigate('/admin-login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-2xl overflow-hidden transform transition-all duration-300 hover:shadow-3xl">
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white p-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold mb-1 animate-fade-in">🎛️ Admin Dashboard</h1>
            <p className="text-gray-300 text-sm">Manage drivers and view statistics</p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg transition-all duration-300 transform hover:scale-105"
          >
            🚪 Logout
          </button>
        </div>

        <div className="p-8">
          <div className="flex gap-4 mb-8 pb-6 border-b-2 border-gray-200">
            <button
              onClick={() => setActiveTab('drivers')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 ${
                activeTab === 'drivers'
                  ? 'bg-blue-500 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              🚗 Driver Management
            </button>
            <button
              onClick={() => setActiveTab('stats')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 ${
                activeTab === 'stats'
                  ? 'bg-blue-500 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              📊 Statistics
            </button>
          </div>

          <div className="animate-fade-in">
            {activeTab === 'drivers' && (
              <div className="space-y-8">
                <AddDriverForm />
                <DriverList />
              </div>
            )}

            {activeTab === 'stats' && <AdminStats />}
          </div>
        </div>
      </div>
    </div>
  );
}
