const express = require('express');
const jwt = require('jsonwebtoken');
const Itinerary = require('../models/Itinerary');

const router = express.Router();

// Middleware to verify JWT
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Save itinerary
router.post('/', auth, async (req, res) => {
  try {
    const { title, preferences, plan, totalCost } = req.body;
    const itinerary = new Itinerary({
      user: req.userId,
      title,
      preferences,
      plan,
      totalCost,
    });
    await itinerary.save();
    res.status(201).json(itinerary);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's itineraries
router.get('/', auth, async (req, res) => {
  try {
    const itineraries = await Itinerary.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(itineraries);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single itinerary
router.get('/:id', auth, async (req, res) => {
  try {
    const itinerary = await Itinerary.findOne({ _id: req.params.id, user: req.userId });
    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found' });
    }
    res.json(itinerary);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update itinerary
router.put('/:id', auth, async (req, res) => {
  try {
    const { title, preferences, plan, totalCost } = req.body;
    const itinerary = await Itinerary.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { title, preferences, plan, totalCost },
      { new: true }
    );
    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found' });
    }
    res.json(itinerary);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete itinerary
router.delete('/:id', auth, async (req, res) => {
  try {
    const itinerary = await Itinerary.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found' });
    }
    res.json({ message: 'Itinerary deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
