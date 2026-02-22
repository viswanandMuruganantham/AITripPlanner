import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "leaflet-defaulticon-compatibility";
import axios from "axios";
import "leaflet-control-geocoder";

const LocationMarker = ({ selecting, setPickup, setDropoff, setPickupAddress, setDropoffAddress }) => {
  useMapEvents({
    async click(e) {
      const { lat, lng } = e.latlng;
      const res = await axios.get(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
      );
      const address = res.data.display_name || "Unknown location";
      if (selecting === "pickup") {
        setPickup({ lat, lng });
        setPickupAddress(address);
      } else {
        setDropoff({ lat, lng });
        setDropoffAddress(address);
      }
    },
  });
  return null;
};

// ✅ Add a new helper component to enable map search
const MapSearchControl = ({ setPickup, setDropoff, setPickupAddress, setDropoffAddress, selecting }) => {
  const map = useMap();
  useEffect(() => {
    const geocoder = L.Control.geocoder({
      defaultMarkGeocode: false,
    })
      .on("markgeocode", async function (e) {
        const { center, name } = e.geocode;
        map.setView(center, 15);
        if (selecting === "pickup") {
          setPickup({ lat: center.lat, lng: center.lng });
          setPickupAddress(name);
        } else {
          setDropoff({ lat: center.lat, lng: center.lng });
          setDropoffAddress(name);
        }
      })
      .addTo(map);
    return () => map.removeControl(geocoder);
  }, [map, selecting]);
  return null;
};

export default function MapSelector({
  pickup,
  setPickup,
  dropoff,
  setDropoff,
  setPickupAddress,
  setDropoffAddress,
}) {
  const [selecting, setSelecting] = useState("pickup");
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    try {
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`
      );
      if (response.data.length > 0) {
        const { lat, lon, display_name } = response.data[0];
        const latNum = parseFloat(lat);
        const lngNum = parseFloat(lon);
        if (selecting === "pickup") {
          setPickup({ lat: latNum, lng: lngNum });
          setPickupAddress(display_name);
        } else {
          setDropoff({ lat: latNum, lng: lngNum });
          setDropoffAddress(display_name);
        }
        setSearchQuery("");
      }
    } catch (error) {
      console.error("Search error:", error);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
      <div className="flex justify-center gap-4 mb-3">
        <button
          className={`px-4 py-2 rounded-lg font-semibold ${
            selecting === "pickup" ? "bg-green-500 text-white" : "bg-gray-200"
          }`}
          onClick={() => setSelecting("pickup")}
        >
          Set Pickup
        </button>
        <button
          className={`px-4 py-2 rounded-lg font-semibold ${
            selecting === "dropoff" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
          onClick={() => setSelecting("dropoff")}
        >
          Set Dropoff
        </button>
      </div>

      <div className="mb-4">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder={`Search for ${selecting} location`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSearch}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Search
          </button>
        </div>
      </div>

      <MapContainer
        center={[13.0827, 80.2707]}
        zoom={13}
        scrollWheelZoom={true}
        className="h-[400px] w-full rounded-lg"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
        />
        <MapSearchControl
          selecting={selecting}
          setPickup={setPickup}
          setDropoff={setDropoff}
          setPickupAddress={setPickupAddress}
          setDropoffAddress={setDropoffAddress}
        />
        <LocationMarker
          selecting={selecting}
          setPickup={setPickup}
          setDropoff={setDropoff}
          setPickupAddress={setPickupAddress}
          setDropoffAddress={setDropoffAddress}
        />
        {pickup && (
          <Marker position={[pickup.lat, pickup.lng]}>
            <Popup>Pickup Location</Popup>
          </Marker>
        )}
        {dropoff && (
          <Marker position={[dropoff.lat, dropoff.lng]}>
            <Popup>Dropoff Location</Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
