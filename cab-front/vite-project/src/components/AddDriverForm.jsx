import React, { useState } from 'react';
import axios from 'axios';

export default function AddDriverForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      setMessage('Admin authentication required');
      setLoading(false);
      return;
    }

    try {
      await axios.post('http://localhost:8080/api/admin/drivers', {
        name,
        email,
        password,
        vehicle,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude)
      }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });

      setMessage('Driver added successfully!');
      setName('');
      setEmail('');
      setPassword('');
      setVehicle('');
      setLatitude('');
      setLongitude('');
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed to add driver');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-10 p-8 bg-white border border-gray-200 rounded-xl shadow-md">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-1">➕ Add New Driver</h3>
        <p className="text-gray-500 text-sm">Enter driver details to add them to the system</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block mb-2 text-gray-700 font-medium text-sm">Driver Name</label>
            <input
              type="text"
              placeholder="Enter driver name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none transition-colors duration-300 bg-white text-gray-800"
            />
          </div>
          <div>
            <label className="block mb-2 text-gray-700 font-medium text-sm">Email</label>
            <input
              type="email"
              placeholder="Enter driver email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none transition-colors duration-300 bg-white text-gray-800"
            />
          </div>
          <div>
            <label className="block mb-2 text-gray-700 font-medium text-sm">Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none transition-colors duration-300 bg-white text-gray-800"
            />
          </div>
          <div>
            <label className="block mb-2 text-gray-700 font-medium text-sm">Vehicle</label>
            <input
              type="text"
              placeholder="Enter vehicle type"
              value={vehicle}
              onChange={(e) => setVehicle(e.target.value)}
              required
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none transition-colors duration-300 bg-white text-gray-800"
            />
          </div>
        </div>

        <div className="flex gap-4 mb-6">
          <div className="flex-1">
            <label className="block mb-2 text-gray-700 font-medium text-sm">Latitude</label>
            <input
              type="number"
              step="any"
              placeholder="e.g., 13.0827"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              required
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none transition-colors duration-300 bg-white text-gray-800"
            />
          </div>
          <div className="flex-1">
            <label className="block mb-2 text-gray-700 font-medium text-sm">Longitude</label>
            <input
              type="number"
              step="any"
              placeholder="e.g., 80.2707"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              required
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none transition-colors duration-300 bg-white text-gray-800"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:cursor-not-allowed disabled:transform-none"
        >
          {loading ? '⏳ Adding Driver...' : '✅ Add Driver'}
        </button>
      </form>

      {message && (
        <div className={`mt-5 p-4 rounded-lg text-sm font-medium ${
          message.includes('success') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {message.includes('success') ? '✅ ' : '❌ '}{message}
        </div>
      )}
    </div>
  );
}
