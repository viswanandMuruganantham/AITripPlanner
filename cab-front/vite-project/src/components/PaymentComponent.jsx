import React, { useState, useEffect } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import axios from "axios";

const stripePromise = loadStripe(
  "pk_test_51S7WQKCHLqIkiDrvR0WB6AntbyeHR9YMTxIdPQCBuyKSTWgz5tN9CmIaPTqNLkID4JWEClbph31So6h3vmdcfprP00Vwv5JWQk"
);

const vehicleOptions = [
  {
    type: "Bike",
    pricePerKm: 8,
    icon: "🏍️",
    description: "1 seat • Affordable and quick",
  },
  {
    type: "Car (4 Seater)",
    pricePerKm: 12,
    icon: "🚗",
    description: "Up to 4 seats • Comfortable ride",
  },
  {
    type: "SUV (6 Seater)",
    pricePerKm: 18,
    icon: "🚙",
    description: "Up to 6 seats • Spacious for family",
  },
  {
    type: "Van",
    pricePerKm: 22,
    icon: "🚐",
    description: "Group travel • Extra luggage space",
  },
];

// --- Utility: calculate distance using Haversine formula
function calculateDistance(pickup, dropoff) {
  if (!pickup || !dropoff) return 0;
  const R = 6371; // Earth radius in km
  const dLat = ((dropoff.lat - pickup.lat) * Math.PI) / 180;
  const dLon = ((dropoff.lng - pickup.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((pickup.lat * Math.PI) / 180) *
      Math.cos((dropoff.lat * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(2);
}

const CheckoutForm = ({ rideId, onSuccess, onCancel, selectedVehicle, estimatedFare }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    setMessage("");

    try {
      const intentRes = await axios.post("http://localhost:8080/api/payment/create-intent", {
        rideId,
        vehicleType: selectedVehicle.type,
        estimatedFare,
      });

      const { clientSecret, paymentIntentId } = intentRes.data;

      const { error } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: { card: elements.getElement(CardElement) },
      });

      if (error) setMessage(error.message);
      else {
        await axios.post("http://localhost:8080/api/payment/confirm", {
          paymentIntentId,
        });
        setMessage("✅ Payment successful! Ride started.");
        onSuccess();
      }
    } catch (err) {
      setMessage(err.response?.data?.error || "Payment failed");
    } finally {
      setLoading(false);
    }
  };

  const handleCashPayment = async () => {
    setLoading(true);
    setMessage("");
    try {
      await axios.post(
        `http://localhost:8080/api/rides/pay-cash/${rideId}`,
        { vehicleType: selectedVehicle.type, estimatedFare },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      setMessage("💵 Ride started with cash payment!");
      onSuccess();
    } catch (err) {
      setMessage(err.response?.data?.error || "Failed to start ride");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h4 className="text-lg font-semibold text-center mb-2">
        Vehicle: {selectedVehicle.icon} {selectedVehicle.type}
      </h4>
      <p className="text-center text-gray-700">
        Estimated Fare: <span className="font-bold text-green-600">₹{estimatedFare}</span>
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 border border-gray-300 rounded-lg">
          <CardElement options={{ style: { base: { fontSize: "16px" } } }} />
        </div>
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={!stripe || loading}
            className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-lg disabled:opacity-50"
          >
            {loading ? "Processing..." : "Pay & Start Ride"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg"
          >
            Cancel
          </button>
        </div>
      </form>
      <div className="text-center">
        <button
          onClick={handleCashPayment}
          disabled={loading}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg disabled:opacity-50"
        >
          {loading ? "Processing..." : "Pay as Cash"}
        </button>
      </div>
      {message && <p className="text-center text-sm text-red-600">{message}</p>}
    </div>
  );
};

const PaymentComponent = ({ rideId, onSuccess, onCancel, pickupCoords, dropoffCoords }) => {
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [distance, setDistance] = useState(0);
  const [estimatedFare, setEstimatedFare] = useState(0);

  useEffect(() => {
    const d = calculateDistance(pickupCoords, dropoffCoords);
    setDistance(d);
  }, [pickupCoords, dropoffCoords]);

  useEffect(() => {
    if (selectedVehicle && distance > 0) {
      setEstimatedFare((selectedVehicle.pricePerKm * distance).toFixed(0));
    }
  }, [selectedVehicle, distance]);

  if (!selectedVehicle)
    return (
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-xl shadow-xl">
        <h3 className="text-xl font-bold mb-4 text-center">Choose Your Ride</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {vehicleOptions.map((v) => (
            <div
              key={v.type}
              onClick={() => setSelectedVehicle(v)}
              className="cursor-pointer border-2 border-gray-200 hover:border-green-500 rounded-lg p-4 flex flex-col items-center justify-center transition-all hover:shadow-md"
            >
              <div className="text-4xl mb-2">{v.icon}</div>
              <h4 className="font-semibold">{v.type}</h4>
              <p className="text-sm text-gray-600 text-center">{v.description}</p>
              {distance > 0 && (
                <p className="mt-2 font-bold text-green-600">
                  ₹{(v.pricePerKm * distance).toFixed(0)} • {distance} km
                </p>
              )}
            </div>
          ))}
        </div>
        <div className="text-center mt-4">
          <button
            onClick={onCancel}
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg"
          >
            Cancel
          </button>
        </div>
      </div>
    );

  return (
    <Elements stripe={stripePromise}>
      <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow-lg">
        <CheckoutForm
          rideId={rideId}
          onSuccess={onSuccess}
          onCancel={onCancel}
          selectedVehicle={selectedVehicle}
          estimatedFare={estimatedFare}
        />
      </div>
    </Elements>
  );
};

export default PaymentComponent;
