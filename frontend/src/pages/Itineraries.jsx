import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Itineraries() {
  const [itineraries, setItineraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchItineraries();
  }, [user, navigate]);

  const fetchItineraries = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/itineraries');
      setItineraries(res.data);
    } catch (err) {
      console.error('Error fetching itineraries:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteItinerary = async (id) => {
    if (window.confirm('Are you sure you want to delete this itinerary?')) {
      try {
        await axios.delete(`http://localhost:5000/api/itineraries/${id}`);
        setItineraries(itineraries.filter(it => it._id !== id));
      } catch (err) {
        console.error('Error deleting itinerary:', err);
      }
    }
  };

  if (loading) return <div className="text-center mt-8">Loading...</div>;

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Itineraries</h1>
        <div className="space-x-4">
          <Link to="/" className="bg-blue-500 text-white px-4 py-2 rounded">New Trip</Link>
          <button onClick={logout} className="bg-red-500 text-white px-4 py-2 rounded">Logout</button>
        </div>
      </div>

      {itineraries.length === 0 ? (
        <div className="text-center mt-8">
          <p className="text-gray-500 mb-4">No saved itineraries yet.</p>
          <Link to="/" className="bg-green-500 text-white px-4 py-2 rounded">Create Your First Trip</Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {itineraries.map((itinerary) => (
            <div key={itinerary._id} className="border rounded-lg p-4 shadow">
              <h3 className="text-xl font-semibold mb-2">{itinerary.title}</h3>
              <p className="text-gray-600 mb-2">
                {itinerary.preferences.days} days • {itinerary.preferences.destinationType}
              </p>
              <p className="text-gray-600 mb-2">
                Budget: {itinerary.preferences.budget || 'Medium'}
              </p>
              {itinerary.totalCost && (
                <p className="text-green-600 font-semibold mb-2">
                  Total Cost: ${itinerary.totalCost.total}
                </p>
              )}
              <div className="flex space-x-2">
                <Link
                  to={`/itinerary/${itinerary._id}`}
                  className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
                >
                  View/Edit
                </Link>
                <button
                  onClick={() => deleteItinerary(itinerary._id)}
                  className="bg-red-500 text-white px-3 py-1 rounded text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
