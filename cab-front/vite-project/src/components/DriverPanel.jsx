import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function DriverPanel() {
  const [availability, setAvailability] = useState(false);
  const [currentRide, setCurrentRide] = useState(null);
  const [earnings, setEarnings] = useState({ totalEarnings: 0, completedRides: 0 });
  const [rideHistory, setRideHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const driverToken = localStorage.getItem('driverToken');

  useEffect(() => {
    if (!driverToken) {
      navigate('/driver-login');
      return;
    }
    fetchData();
  }, [driverToken, navigate]);

  const fetchData = async () => {
    try {
      const [availabilityRes, currentRes, earningsRes, historyRes] = await Promise.all([
        axios.get('http://localhost:8080/api/drivers/availability', { headers: { Authorization: `Bearer ${driverToken}` } }),
        axios.get('http://localhost:8080/api/drivers/rides/current', { headers: { Authorization: `Bearer ${driverToken}` } }),
        axios.get('http://localhost:8080/api/drivers/earnings', { headers: { Authorization: `Bearer ${driverToken}` } }),
        axios.get('http://localhost:8080/api/drivers/rides/history', { headers: { Authorization: `Bearer ${driverToken}` } })
      ]);
      setAvailability(availabilityRes.data.available);
      setCurrentRide(currentRes.data.ride);
      setEarnings(earningsRes.data);
      setRideHistory(historyRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  const toggleAvailability = async () => {
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:8080/api/drivers/availability', {}, { headers: { Authorization: `Bearer ${driverToken}` } });
      setAvailability(res.data.available);
    } catch (err) {
      console.error('Error toggling availability:', err);
    } finally {
      setLoading(false);
    }
  };



  const completeRide = async (rideId) => {
    setLoading(true);
    try {
      await axios.post(`http://localhost:8080/api/drivers/rides/${rideId}/complete`, {}, { headers: { Authorization: `Bearer ${driverToken}` } });
      fetchData();
    } catch (err) {
      console.error('Error completing ride:', err);
    } finally {
      setLoading(false);
    }
  };

  const withdrawEarnings = async () => {
    setLoading(true);
    try {
      await axios.post('http://localhost:8080/api/drivers/withdraw', {}, { headers: { Authorization: `Bearer ${driverToken}` } });
      setEarnings({ ...earnings, totalEarnings: 0 });
      alert('Earnings withdrawn successfully!');
    } catch (err) {
      console.error('Error withdrawing earnings:', err);
      alert('Error withdrawing earnings');
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('driverToken');
    localStorage.removeItem('driverRole');
    navigate('/driver-login');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">🚗 Driver Dashboard</h1>
          <button
            onClick={logout}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors duration-300"
          >
            Logout
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/*}
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Availability</h3>
            <div className="flex items-center justify-between">
              <span className={`text-2xl ${availability ? 'text-green-500' : 'text-red-500'}`}>
                {availability ? '🟢 Online' : '🔴 Offline'}
              </span>
              <button
                onClick={toggleAvailability}
                disabled={loading}
                className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-3 py-1 rounded-lg transition-colors duration-300"
              >
                Toggle
              </button>
            </div>
          </div>
          */}

          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Earnings</h3>
            <p className="text-2xl font-bold text-green-600">₹{earnings.totalEarnings.toFixed(2)}</p>
            <p className="text-sm text-gray-600">{earnings.completedRides} rides completed</p>
            <button
              onClick={withdrawEarnings}
              disabled={loading || earnings.totalEarnings === 0}
              className="bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white px-3 py-1 rounded-lg transition-colors duration-300 mt-2"
            >
              Withdraw
            </button>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Assigned Ride</h3>
            <p className="text-2xl font-bold text-blue-600">{currentRide ? 'Yes' : 'No'}</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Current Ride</h3>
            <p className="text-2xl font-bold text-purple-600">{currentRide ? 'Active' : 'None'}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Assigned Ride</h3>
            {currentRide ? (
              <div className="border border-gray-200 rounded-lg p-4">
                <p className="font-semibold">Ride #{currentRide.id}</p>
                <p className="text-sm text-gray-600">From: {currentRide.pickup}</p>
                <p className="text-sm text-gray-600">To: {currentRide.dropoff}</p>
                <p className="text-sm text-gray-600">Fare: ₹{currentRide.fare}</p>
                <p className="text-sm text-gray-600">Status: {currentRide.status}</p>
                <button
                  onClick={() => completeRide(currentRide.id)}
                  disabled={loading}
                  className="bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white px-3 py-1 rounded-lg transition-colors duration-300 mt-2"
                >
                  Complete Ride
                </button>
              </div>
            ) : (
              <p className="text-gray-600">No assigned ride</p>
            )}
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Ride History</h3>
            {rideHistory.length > 0 ? (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {rideHistory.map((ride) => (
                  <div key={ride.id} className="border border-gray-200 rounded-lg p-3">
                    <p className="font-semibold">Ride #{ride.id}</p>
                    <p className="text-sm text-gray-600">From: {ride.pickup}</p>
                    <p className="text-sm text-gray-600">To: {ride.dropoff}</p>
                    <p className="text-sm text-gray-600">Fare: ₹{ride.fare}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">No completed rides yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
