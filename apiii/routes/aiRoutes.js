const express = require('express');
const { generateTripPlan } = require('./geminiHelper.js'); // import helper
const router = express.Router();

router.post('/plan', async (req, res) => {
  const { preferences } = req.body;

  console.log("Received preferences:", preferences);

  if (!preferences || !Array.isArray(preferences.interests)) {
    return res.status(400).json({ message: "Invalid preferences format" });
  }

  try {
    const result = await generateTripPlan(preferences, 'AIzaSyAwVRnpaWzNUB64TxD_guRpOB73Dcyl9-k');
    console.log("Generated result:", result);

    // Handle both old array format and new object format
    if (Array.isArray(result)) {
      res.json({ plan: result, totalCost: null });
    } else {
      res.json(result);
    }
  } catch (err) {
    const status = err.response?.status || 500;
    const message = err.response?.data?.error?.message || "Error generating trip plan";
    res.status(status).json({ message });
  }
});

module.exports = router;

