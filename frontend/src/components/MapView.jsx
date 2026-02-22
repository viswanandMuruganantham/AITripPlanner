import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export default function MapView({ plan }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (!plan || !Array.isArray(plan) || plan.length === 0) return;

    // Initialize map if not already done
    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current).setView([20.5937, 78.9629], 5); // Center on India

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(mapInstanceRef.current);
    }

    const map = mapInstanceRef.current;

    // Clear existing markers and routes
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.Polyline) {
        map.removeLayer(layer);
      }
    });

    const markers = [];
    const coordinates = [];

    // Add markers for each location
    plan.forEach((day, index) => {
      if (day.location) {
        // Use a simple geocoding approach - in production, use a proper geocoding service
        // For demo purposes, we'll use approximate coordinates for Indian locations
        const coords = getApproximateCoordinates(day.location);

        if (coords) {
          const marker = L.marker(coords)
            .addTo(map)
            .bindPopup(`
              <div>
                <h3>${day.day}</h3>
                <p><strong>${day.location}</strong></p>
                <p>${day.activity}</p>
                ${day.distance ? `<p>Distance: ${day.distance}</p>` : ''}
                ${day.hotel ? `<p>🏨 ${day.hotel.name}<br>Price: ${day.hotel.price}</p>` : ''}
              </div>
            `);

          markers.push(marker);
          coordinates.push(coords);
        }
      }
    });

    // Draw route if we have multiple points
    if (coordinates.length > 1) {
      const route = L.polyline(coordinates, {
        color: 'blue',
        weight: 3,
        opacity: 0.7
      }).addTo(map);

      // Fit map to show all markers
      const group = new L.featureGroup(markers);
      map.fitBounds(group.getBounds().pad(0.1));
    } else if (coordinates.length === 1) {
      map.setView(coordinates[0], 10);
    }

    // Cleanup function
    return () => {
      // Map cleanup is handled by React's cleanup
    };
  }, [plan]);

  // Simple function to get approximate coordinates for Indian locations
  // In production, use a proper geocoding API
  function getApproximateCoordinates(location) {
    const locationMap = {
      'Mahabalipuram': [12.6269, 80.1928],
      'Chennai': [13.0827, 80.2707],
      'Mumbai': [19.0760, 72.8777],
      'Delhi': [28.7041, 77.1025],
      'Kolkata': [22.5726, 88.3639],
      'Bangalore': [12.9716, 77.5946],
      'Hyderabad': [17.3850, 78.4867],
      'Pune': [18.5204, 73.8567],
      'Ahmedabad': [23.0225, 72.5714],
      'Jaipur': [26.9124, 75.7873],
      'Goa': [15.2993, 74.1240],
      'Kerala': [10.8505, 76.2711],
      'Rajasthan': [27.0238, 74.2179],
      'Uttarakhand': [30.0668, 79.0193],
      'Himachal Pradesh': [31.1048, 77.1734],
      'Karnataka': [15.3173, 75.7139],
      'Tamil Nadu': [11.1271, 78.6569],
      'Maharashtra': [19.7515, 75.7139],
      'Gujarat': [22.2587, 71.1924],
      'Punjab': [31.1471, 75.3412],
      'Haryana': [29.0588, 76.0856],
      'Uttar Pradesh': [26.8467, 80.9462],
      'Madhya Pradesh': [22.9734, 78.6569],
      'Bihar': [25.0961, 85.3131],
      'West Bengal': [22.9868, 87.8550],
      'Odisha': [20.9517, 85.0985],
      'Chhattisgarh': [21.2787, 81.8661],
      'Jharkhand': [23.6102, 85.2799],
      'Telangana': [18.1124, 79.0193],
      'Andhra Pradesh': [15.9129, 79.7400],
      'Assam': [26.2006, 92.9376],
      'Sikkim': [27.5330, 88.5122],
      'Arunachal Pradesh': [28.2180, 94.7278],
      'Nagaland': [26.1584, 94.5624],
      'Manipur': [24.6637, 93.9063],
      'Mizoram': [23.1645, 92.9376],
      'Tripura': [23.9408, 91.9882],
      'Meghalaya': [25.4670, 91.3662]
    };

    // Try exact match first
    if (locationMap[location]) {
      return locationMap[location];
    }

    // Try partial match
    for (const [key, coords] of Object.entries(locationMap)) {
      if (location.toLowerCase().includes(key.toLowerCase()) ||
          key.toLowerCase().includes(location.toLowerCase())) {
        return coords;
      }
    }

    // Default to center of India if no match
    return [20.5937, 78.9629];
  }

  return (
    <div
      ref={mapRef}
      style={{ height: '400px', width: '100%' }}
      className="rounded-lg border"
    />
  );
}
