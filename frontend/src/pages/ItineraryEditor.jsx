import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import MapView from '../components/MapView';

export default function ItineraryEditor() {
  const { id } = useParams();
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchItinerary();
  }, [user, id, navigate]);

  const fetchItinerary = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/itineraries/${id}`);
      setItinerary(res.data);
    } catch (err) {
      console.error('Error fetching itinerary:', err);
      navigate('/itineraries');
    } finally {
      setLoading(false);
    }
  };

  const saveItinerary = async () => {
    try {
      await axios.put(`http://localhost:5000/api/itineraries/${id}`, itinerary);
      setEditing(false);
      alert('Itinerary saved successfully!');
    } catch (err) {
      console.error('Error saving itinerary:', err);
      alert('Error saving itinerary');
    }
  };

  if (loading) return <div className="text-center mt-8">Loading...</div>;
  if (!itinerary) return <div className="text-center mt-8">Itinerary not found</div>;

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{itinerary.title}</h1>
        <div className="space-x-4">
          <button
            onClick={() => setEditing(!editing)}
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            {editing ? 'Cancel' : 'Edit'}
          </button>
          {editing && (
            <button
              onClick={saveItinerary}
              className="bg-green-500 text-white px-4 py-2 rounded"
            >
              Save
            </button>
          )}
          <button
            onClick={() => navigate('/itineraries')}
            className="bg-gray-500 text-white px-4 py-2 rounded"
          >
            Back
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h2 className="text-2xl font-semibold mb-4">Trip Details</h2>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">Title</label>
            {editing ? (
              <input
                type="text"
                value={itinerary.title}
                onChange={(e) => setItinerary({ ...itinerary, title: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
              />
            ) : (
              <p className="mt-1 text-lg">{itinerary.title}</p>
            )}
          </div>

          <div className="mb-4">
            <h3 className="text-lg font-medium">Preferences</h3>
            <p>Days: {itinerary.preferences.days}</p>
            <p>Destination: {itinerary.preferences.destinationType}</p>
            <p>Style: {itinerary.preferences.travelStyle}</p>
            <p>Budget: {itinerary.preferences.budget || 'Medium'}</p>
            <p>Interests: {itinerary.preferences.interests.join(', ')}</p>
          </div>

          {itinerary.totalCost && (
            <div className="mb-4">
              <h3 className="text-lg font-medium">Total Cost</h3>
              <p>Accommodation: ${itinerary.totalCost.accommodation}</p>
              <p>Food: ${itinerary.totalCost.food}</p>
              <p>Activities: ${itinerary.totalCost.activities}</p>
              <p>Transportation: ${itinerary.totalCost.transportation}</p>
              <p className="font-bold">Total: ${itinerary.totalCost.total}</p>
            </div>
          )}

          <div className="timeline-container">
            <h2 className="timeline-title">Itinerary</h2>
            <div className="timeline">
              {itinerary.plan.map((day, idx) => (
                <div key={idx} className="timeline-item">
                  <div className="timeline-dot"></div>
                  <div className="timeline-content">
                    <h3 className="day">{day.day}</h3>
                    <p className="location">{day.location}</p>
                    {day.distance && <p className="distance">📏 Distance: {day.distance}</p>}
                    <p className="activity">🏖️ {day.activity}</p>
                    <p className="notes">{day.notes}</p>
                    {day.hotel && (
                      <div className="hotel-info mt-2 p-2 bg-gray-100 rounded">
                        <p className="font-medium">🏨 {day.hotel.name}</p>
                        <p>Price: {day.hotel.price}</p>
                        <p>Rating: {day.hotel.rating}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-semibold mb-4">Map View</h2>
          <MapView plan={itinerary.plan} />
        </div>
      </div>
    </div>
  );
}
