

import { useState } from "react";
import { generateTripPlan } from "../api/aiApi";
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import MapView from './MapView';

export default function TripPlannerForm() {
  const [preferences, setPreferences] = useState({
    startLocation: "",
    destinationType: "",
    days: 3,
    travelStyle: "",
    interests: [],
    budget: "Medium",
    groupSize: 1, // New: Group size for cost calculation
    transportation: "Public" // New: Preferred transportation
  });

  const [plan, setPlan] = useState(null);
  const [totalCost, setTotalCost] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "interests") {
      setPreferences({
        ...preferences,
        interests: value.split(",").map((s) => s.trim()).filter(s => s)
      });
    } else if (name === "days") {
      setPreferences({
        ...preferences,
        days: Math.max(1, Math.min(14, parseInt(value) || 3))
      });
    } else if (name === "groupSize") {
      setPreferences({
        ...preferences,
        groupSize: Math.max(1, parseInt(value) || 1)
      });
    } else {
      setPreferences({ ...preferences, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    console.log("User preferences:", preferences);

    try {
      const res = await generateTripPlan(preferences);
      let planData = res.data.plan;
      let costData = res.data.totalCost;

      // Handle different response formats
      if (typeof planData === "string") {
        const cleaned = planData
          .replace(/```json\s*/i, "")
          .replace(/```/g, "")
          .trim();

        try {
          const parsed = JSON.parse(cleaned);
          planData = parsed.plan || parsed;
          costData = parsed.totalCost || costData;
        } catch (err) {
          console.warn("Failed to parse cleaned plan, using raw text");
          planData = cleaned;
        }
      }

      console.log("Received plan (parsed):", planData);
      console.log("Received cost data:", costData);
      setPlan(planData);
      setTotalCost(costData);
    } catch (err) {
      console.error("Error fetching trip plan:", err);
      setError("Failed to generate trip plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const saveItinerary = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    const title = prompt('Enter a title for your itinerary:');
    if (!title) return;

    setSaving(true);
    try {
      await axios.post('http://localhost:5000/api/itineraries', {
        title,
        preferences,
        plan,
        totalCost,
      });
      alert('Itinerary saved successfully!');
      navigate('/itineraries');
    } catch (err) {
      console.error('Error saving itinerary:', err);
      alert('Error saving itinerary');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">AI Trip Planner</h1>
        <div className="space-x-4">
          {user ? (
            <>
              <button
                onClick={() => navigate('/itineraries')}
                className="bg-blue-500 text-white px-4 py-2 rounded"
              >
                My Itineraries
              </button>
              <button
                onClick={() => {
                  localStorage.removeItem('token');
                  window.location.reload();
                }}
                className="bg-red-500 text-white px-4 py-2 rounded"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => navigate('/login')}
                className="bg-blue-500 text-white px-4 py-2 rounded"
              >
                Login
              </button>
              <button
                onClick={() => navigate('/signup')}
                className="bg-green-500 text-white px-4 py-2 rounded"
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            name="startLocation"
            placeholder="Starting Location (e.g., Chennai)"
            value={preferences.startLocation}
            onChange={handleChange}
            className="border border-gray-300 rounded-md p-2"
            required
          />

          <input
            name="destinationType"
            placeholder="Destination Type (e.g., Beaches, Hills)"
            value={preferences.destinationType}
            onChange={handleChange}
            className="border border-gray-300 rounded-md p-2"
            required
          />

          <input
            name="days"
            type="number"
            placeholder="Number of Days"
            value={preferences.days}
            onChange={handleChange}
            className="border border-gray-300 rounded-md p-2"
            min="1"
            max="14"
            required
          />

          <input
            name="travelStyle"
            placeholder="Travel Style (e.g., Budget, Luxury, Adventure)"
            value={preferences.travelStyle}
            onChange={handleChange}
            className="border border-gray-300 rounded-md p-2"
            required
          />

          <input
            name="interests"
            placeholder="Interests (comma separated, e.g., temples, food, photography)"
            value={preferences.interests.join(', ')}
            onChange={handleChange}
            className="border border-gray-300 rounded-md p-2"
            required
          />

          <select
            name="budget"
            value={preferences.budget}
            onChange={handleChange}
            className="border border-gray-300 rounded-md p-2"
          >
            <option value="Low">Low Budget</option>
            <option value="Medium">Medium Budget</option>
            <option value="Luxury">Luxury</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-4 bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600 disabled:opacity-50"
        >
          {loading ? "Generating..." : "Generate Trip Plan"}
        </button>
      </form>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* ✅ Display trip plan */}
      {plan && Array.isArray(plan) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold">✈️ Your Personalized Trip Itinerary</h2>
              {user && (
                <button
                  onClick={saveItinerary}
                  disabled={saving}
                  className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Itinerary'}
                </button>
              )}
            </div>

            {totalCost && (
              <div className="bg-green-100 p-4 rounded-lg mb-4">
                <h3 className="text-lg font-semibold mb-2">💰 Total Cost Estimate</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>Accommodation: ${totalCost.accommodation}</div>
                  <div>Food: ${totalCost.food}</div>
                  <div>Activities: ${totalCost.activities}</div>
                  <div>Transportation: ${totalCost.transportation}</div>
                  <div className="col-span-2 font-bold text-lg">Total: ${totalCost.total}</div>
                </div>
              </div>
            )}

            <div className="timeline-container">
              <div className="timeline">
                {plan.map((day, idx) => (
                  <div key={idx} className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                      <h3 className="day">{day.day}</h3>

                      {/* 🔗 Clickable location that opens in Google Maps */}
                      <p
                        className="location text-blue-600 cursor-pointer underline"
                        onClick={() =>
                          window.open(
                            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              day.location
                            )}`,
                            "_blank"
                          )
                        }
                      >
                        📍 {day.location}
                      </p>

                      {/* 🧭 Show distance if Gemini includes it */}
                      {day.distance && (
                        <p className="distance">📏 Distance: {day.distance}</p>
                      )}

                      <p className="activity">🏖️ {day.activity}</p>
                      <p className="notes">{day.notes}</p>

                      {/* 🏨 Show hotel info if available */}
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
            <h2 className="text-2xl font-semibold mb-4">🗺️ Map View</h2>
            <MapView plan={plan} />
          </div>
        </div>
      )}
    </div>
  );
}
