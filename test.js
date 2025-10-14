const axios = require('axios');

async function runTest() {
  try {
    const prompt = `
  Generate a 3 day travel itinerary for a any traveler.
  Start from: kodaikanal.
  Destination type: chennai.
  Traveler interests: relax.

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
          'x-goog-api-key': 'AIzaSyAwVRnpaWzNUB64TxD_guRpOB73Dcyl9-k', // replace with your real key
          'Content-Type': 'application/json'
        }
      }
    );

    const planText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    console.log("Gemini response text:\n", planText);
  } catch (error) {
    console.error("Error:", error.response?.data || error.message);
  }
}

runTest();
