import React, { useEffect, useState } from 'react';
import axios from 'axios';
import PaymentComponent from '../components/PaymentComponent';
import MapSelector from "../components/MapSelector";


export default function Home() {
  const [pickup, setPickup] = useState('');
const [dropoff, setDropoff] = useState('');
const [pickupCoords, setPickupCoords] = useState(null);
const [dropoffCoords, setDropoffCoords] = useState(null);

  const [drivers, setDrivers] = useState([]);
  const [myRides, setMyRides] = useState([]);
  const [paymentRideId, setPaymentRideId] = useState(null);

  const token = localStorage.getItem('token');

  const fetchDrivers = async () => {
    const res = await axios.get('http://localhost:8080/api/drivers/available');
    setDrivers(res.data);
  };

  const book = async (driverId = null) => {
    if (!pickup.trim() || !dropoff.trim()) {
      alert('Please enter valid pickup and dropoff locations');
      return;
    }
    console.log('Booking request:', { pickup, dropoff });
    try {
      const res = await axios.post('http://localhost:8080/api/rides/book', { pickup, dropoff }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('Booking response:', res.data);
      // Instead of alert, show payment component
      setPaymentRideId(res.data.rideId);
    } catch (err) {
      console.log('Booking error:', err.response);
      alert(err.response?.data?.error || 'Booking failed');
    }
  };
  const fetchMyRides = async () => {
    const res = await axios.get('http://localhost:8080/api/rides/my-rides', {
      headers: { Authorization: `Bearer ${token}` }
    });
    setMyRides(res.data);
  };

  const cancelRide = async (rideId) => {
    if (!confirm('Are you sure you want to cancel this ride?')) return;

    try {
      await axios.post(`http://localhost:8080/api/rides/cancel/${rideId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Ride cancelled successfully');
      fetchMyRides();
      fetchDrivers();
    } catch (err) {
      console.log('Cancel error:', err.response);
      alert(err.response?.data?.error || 'Failed to cancel ride');
    }
  };

  useEffect(() => { fetchDrivers(); fetchMyRides(); }, []);

  const handlePaymentSuccess = () => {
    setPaymentRideId(null);
    fetchMyRides();
    fetchDrivers();
  };

  const handlePaymentCancel = () => {
    setPaymentRideId(null);
  };
  // add above return
const [pickupSuggestions, setPickupSuggestions] = useState([]);
const [dropoffSuggestions, setDropoffSuggestions] = useState([]);

const fetchSuggestions = async (query, setter) => {
  if (query.length < 3) {
    setter([]);
    return;
  }
  try {
    const res = await axios.get(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`
    );
    setter(res.data);
  } catch (err) {
    console.error("Suggestion fetch failed", err);
  }
};


  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 to-blue-500 p-6">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl font-bold text-white mb-8 text-center animate-fade-in">🚗 Cab Booking Application</h2>

        {!paymentRideId ? (
          <>
            <div className="bg-white rounded-xl shadow-2xl p-6 mb-8 transform transition-all duration-300 hover:scale-105">
             <MapSelector
  pickup={pickupCoords}
  setPickup={setPickupCoords}
  dropoff={dropoffCoords}
  setDropoff={setDropoffCoords}
  setPickupAddress={setPickup}
  setDropoffAddress={setDropoff}
/>


              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div className="grid md:grid-cols-2 gap-4 mb-4 relative">
  <div className="relative">
    <input
      placeholder="Pickup (address or landmark)"
      value={pickup}
      onChange={(e) => {
        setPickup(e.target.value);
        fetchSuggestions(e.target.value, setPickupSuggestions);
      }}
      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-green-500 focus:outline-none transition-colors duration-300 bg-white text-gray-800"
    />
    {pickupSuggestions.length > 0 && (
      <ul className="absolute bg-white border border-gray-300 rounded-lg mt-1 w-full max-h-48 overflow-y-auto z-10">
        {pickupSuggestions.map((s, idx) => (
          <li
            key={idx}
            onClick={() => {
              setPickup(s.display_name);
              setPickupSuggestions([]);
              setPickupCoords({ lat: s.lat, lng: s.lon });
            }}
            className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
          >
            {s.display_name}
          </li>
        ))}
      </ul>
    )}
  </div>

  <div className="relative">
    <input
      placeholder="Dropoff"
      value={dropoff}
      onChange={(e) => {
        setDropoff(e.target.value);
        fetchSuggestions(e.target.value, setDropoffSuggestions);
      }}
      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none transition-colors duration-300 bg-white text-gray-800"
    />
    {dropoffSuggestions.length > 0 && (
      <ul className="absolute bg-white border border-gray-300 rounded-lg mt-1 w-full max-h-48 overflow-y-auto z-10">
        {dropoffSuggestions.map((s, idx) => (
          <li
            key={idx}
            onClick={() => {
              setDropoff(s.display_name);
              setDropoffSuggestions([]);
              setDropoffCoords({ lat: s.lat, lng: s.lon });
            }}
            className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
          >
            {s.display_name}
          </li>
        ))}
      </ul>
    )}
  </div>
</div>

              </div>
              <button
                onClick={() => book()}
                className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105"
              >
                🚕 Request Ride (auto-assign)
              </button>
            </div>

            <h3 className="text-2xl font-bold text-white mb-6">Available Drivers</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {drivers.map(d => (
                <div key={d.id} className="bg-white rounded-xl shadow-lg p-6 transform transition-all duration-300 hover:scale-105 hover:shadow-2xl">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xl mr-4">
                      👤
                    </div>
                    <div>
                      <div className="font-bold text-lg text-gray-800">{d.name}</div>
                      <div className="text-gray-600">{d.vehicle}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => book(d.id)}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-300 transform hover:scale-105"
                  >
                    Book with {d.name}
                  </button>
                </div>
              ))}
            </div>

            <h3 className="text-2xl font-bold text-white mb-6">My Rides</h3>
            <div className="bg-white rounded-xl shadow-2xl p-6 mb-8">
              {myRides.length === 0 ? (
                <p className="text-gray-600 text-center py-8">No rides yet. Book your first ride!</p>
              ) : (
                <ul className="space-y-4">
                  {myRides.map(r => (
                    <li key={r.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-300">
                      <div className="flex items-center flex-1">
                        <span className="text-2xl mr-4">🚗</span>
                        <div className="flex-1">
                          <div className="font-semibold text-gray-800">{r.pickup} → {r.dropoff}</div>
                          <div className="text-sm text-gray-600">Status: {r.status} | Driver: {r.driver?.name || 'N/A'}</div>
                          {r.driver && <div className="text-sm text-gray-600">Driver Contact: 9876543210</div>}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          r.status === 'ONGOING' ? 'bg-green-100 text-green-800' :
                          r.status === 'COMPLETED' ? 'bg-blue-100 text-blue-800' :
                          r.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {r.status}
                        </span>
                        {r.status !== 'COMPLETED' && r.status !== 'CANCELLED' && (
                          <button
                            onClick={() => cancelRide(r.id)}
                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm font-medium transition-all duration-300 transform hover:scale-105"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="text-center">
              <button
                onClick={() => { localStorage.removeItem('token'); window.location.reload(); }}
                className="bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105"
              >
                🚪 Logout
              </button>
            </div>
          </>
        ) : (
          <PaymentComponent
  rideId={paymentRideId}
  onSuccess={handlePaymentSuccess}
  onCancel={handlePaymentCancel}
  pickupCoords={pickupCoords}
  dropoffCoords={dropoffCoords}
/>

        )}
      </div>
    </div>
  );
}
