const axios = require('axios');

async function generateTripPlan(preferences, apiKey) {
const prompt = `
  Generate a ${preferences.days}-day travel itinerary for a ${preferences.travelStyle} traveler with a ${preferences.budget || 'medium'} budget.
  Start from: ${preferences.startLocation}.
  Destination : ${preferences.destinationType}.
  Traveler interests: ${preferences.interests.join(", ")}.

  For each day, include:
  - Day number
  - Location name
  - Activity
  - Notes
  - Approximate distance (in kilometers) from the starting location
  - Hotel suggestion in ${preferences.budget || 'medium'} budget range (include name, approximate price per night, rating)
  - Estimated daily cost breakdown (accommodation, food, activities, transportation)

  Also provide total estimated cost for the entire trip.

  Return the response as a valid JSON object with two keys: "plan" (array) and "totalCost" (object). Example format:

  {
    "plan": [
      {
        "day": "Day 1",
        "location": "Mahabalipuram",
        "activity": "Visit Shore Temple and beaches",
        "notes": "Start early to enjoy the sunrise",
        "distance": "57 km",
        "hotel": {
          "name": "Hotel Example",
          "price": "$50-80/night",
          "rating": "4.2/5"
        }
      },
      ...
    ],
    "totalCost": {
      "accommodation": 400,
      "food": 150,
      "activities": 100,
      "transportation": 200,
      "total": 850
    }
  }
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
