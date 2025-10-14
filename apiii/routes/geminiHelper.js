const axios = require('axios');

async function generateTripPlan(preferences, apiKey) {
const prompt = `
  Generate a ${preferences.days}-day travel itinerary for a ${preferences.travelStyle} traveler.
  Start from: ${preferences.startLocation}.
  Destination : ${preferences.destinationType}.
  Traveler interests: ${preferences.interests.join(", ")}.

  For each day, include:
  - Day number
  - Location name
  - Activity
  - Notes
  - Approximate distance (in kilometers) from the starting location.

  Return the response as a valid JSON array. Example format:

  [
    {
      "day": "Day 1",
      "location": "Mahabalipuram",
      "activity": "Visit Shore Temple and beaches",
      "notes": "Start early to enjoy the sunrise",
      "distance": "57 km"
    },
    ...
  ]
  `;


  try {
    const response = await axios.post(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      {
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ]
      },
      {
        headers: {
          'x-goog-api-key': apiKey,
          'Content-Type': 'application/json'
        }
      }
    );

    // Gemini returns data in candidates[0].content.parts[0].text
    const planText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!planText) throw new Error("Gemini response missing text");

    // Try to parse JSON
    try {
      return JSON.parse(planText);
    } catch (err) {
      console.warn("Gemini output not valid JSON, returning raw text");
      return planText;
    }

  } catch (error) {
    console.error("Error calling Gemini API:", error.response?.data || error.message);
    throw error;
  }
}

module.exports = { generateTripPlan };
