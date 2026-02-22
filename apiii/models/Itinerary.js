const mongoose = require('mongoose');

const itinerarySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  preferences: {
    startLocation: String,
    destinationType: String,
    days: Number,
    travelStyle: String,
    interests: [String],
    budget: String, // Low, Medium, Luxury
  },
  plan: [{
    day: String,
    location: String,
    activity: String,
    notes: String,
    distance: String,
    hotel: {
      name: String,
      price: String,
      rating: String,
    },
  }],
  totalCost: {
    accommodation: Number,
    activities: Number,
    food: Number,
    transportation: Number,
    total: Number,
  },
}, { timestamps: true });

module.exports = mongoose.model('Itinerary', itinerarySchema);
