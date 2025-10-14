// import { useState } from "react";
// import { generateTripPlan } from "../api/aiApi";

// export default function TripPlannerForm() {
//   const [preferences, setPreferences] = useState({
//     destinationType: "",
//     days: 3,
//     travelStyle: "",
//     interests: []
//   });
//   const [plan, setPlan] = useState(null);

//   const handleChange = (e) => {
//     if (e.target.name === 'interests') {
//       setPreferences({ ...preferences, interests: e.target.value.split(',').map(s => s.trim()) });
//     } else if (e.target.name === 'days') {
//       setPreferences({ ...preferences, days: parseInt(e.target.value) || 3 });
//     } else {
//       setPreferences({ ...preferences, [e.target.name]: e.target.value });
//     }
//   };

//   // const handleSubmit = async (e) => {
//   //   console.log(preferences);
//   //   e.preventDefault();
//   //   const res = await generateTripPlan(preferences);

//   //   console.log("Received plan:", res.data.plan);

//   //   setPlan(res.data.plan);
//   // };

//  const handleSubmit = async (e) => {
//   e.preventDefault();
//   console.log(preferences);

//   try {
//     const res = await generateTripPlan(preferences);
//     let planData = res.data.plan;

//     if (typeof planData === "string") {
//       // 🧹 Remove markdown code block formatting (```json ... ```)
//       const cleaned = planData
//         .replace(/```json\s*/i, '') // remove opening ```json
//         .replace(/```/g, '')        // remove closing ```
//         .trim();

//       try {
//         planData = JSON.parse(cleaned);
//       } catch (err) {
//         console.warn("Failed to parse cleaned plan, using raw text");
//         planData = cleaned;
//       }
//     }

//     console.log("Received plan (parsed):", planData);
//     setPlan(planData);
//   } catch (err) {
//     console.error("Error fetching trip plan:", err);
//   }
// };


//   return (
//     <div className="container">
//       <form onSubmit={handleSubmit} className="form">
//         <input name="destinationType" placeholder="Destination Type" onChange={handleChange} />
//         <input name="days" type="number" placeholder="Number of Days" onChange={handleChange} />
//         <input name="travelStyle" placeholder="Travel Style" onChange={handleChange} />
//         <input name="interests" placeholder="Interests (comma separated)" onChange={handleChange} />
//         <button type="submit">Generate Trip</button>
//       </form>

//       {/* {plan && Array.isArray(plan) && (
//         <div className="timeline-container">
//           <h2 className="timeline-title">✈️ Your Personalized Trip Itinerary</h2>
//           <div className="timeline">
//             {plan.map((day, idx) => (
//               <div key={idx} className="timeline-item">
//                 <div className="timeline-dot"></div>
//                 <div className="timeline-content">
//                   <h3 className="day">{day.day}</h3>
//                   <p className="location">{day.location}</p>
//                   <p className="activity">🏖️ {day.activity}</p>
//                   <p className="notes">{day.notes}</p>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       )} */}
//       {plan && Array.isArray(plan) && (
//   <div className="timeline-container">
//     <h2 className="timeline-title">✈️ Your Personalized Trip Itinerary</h2>
//     <div className="timeline">
//       {plan.map((day, idx) => (
//         <div key={idx} className="timeline-item">
//           <div className="timeline-dot"></div>
//           <div className="timeline-content">
//             <h3 className="day">{day.day}</h3>

//             {/* 🔗 Clickable location that opens in Google Maps */}
//             <p 
//               className="location" 
//               style={{ color: "blue", cursor: "pointer", textDecoration: "underline" }}
//               onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(day.location)}`, "_blank")}
//             >
//               📍 {day.location}
//             </p>

//             <p className="activity">🏖️ {day.activity}</p>
//             <p className="notes">{day.notes}</p>
//           </div>
//         </div>
//       ))}
//     </div>
//   </div>
// )}

//     </div>
//   );
// }

import { useState } from "react";
import { generateTripPlan } from "../api/aiApi";

export default function TripPlannerForm() {
  const [preferences, setPreferences] = useState({
    startLocation: "", // 🆕 Starting point
    destinationType: "",
    days: 3,
    travelStyle: "",
    interests: []
  });

  const [plan, setPlan] = useState(null);

  const handleChange = (e) => {
    if (e.target.name === "interests") {
      setPreferences({
        ...preferences,
        interests: e.target.value.split(",").map((s) => s.trim())
      });
    } else if (e.target.name === "days") {
      setPreferences({
        ...preferences,
        days: parseInt(e.target.value) || 3
      });
    } else {
      setPreferences({ ...preferences, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("User preferences:", preferences);

    try {
      const res = await generateTripPlan(preferences);
      let planData = res.data.plan;

      if (typeof planData === "string") {
        // 🧹 Remove markdown formatting (```json ... ```)
        const cleaned = planData
          .replace(/```json\s*/i, "")
          .replace(/```/g, "")
          .trim();

        try {
          planData = JSON.parse(cleaned);
        } catch (err) {
          console.warn("Failed to parse cleaned plan, using raw text");
          planData = cleaned;
        }
      }

      console.log("Received plan (parsed):", planData);
      setPlan(planData);
    } catch (err) {
      console.error("Error fetching trip plan:", err);
    }
  };

  return (
    <div className="container">
      <form onSubmit={handleSubmit} className="form">
        {/* 🆕 Starting point input */}
        <input
          name="startLocation"
          placeholder="Starting Location (e.g., Chennai)"
          onChange={handleChange}
        />

        <input
          name="destinationType"
          placeholder="Destination Type (e.g., Beaches, Hills)"
          onChange={handleChange}
        />

        <input
          name="days"
          type="number"
          placeholder="Number of Days"
          onChange={handleChange}
        />

        <input
          name="travelStyle"
          placeholder="Travel Style (e.g., Budget, Luxury, Adventure)"
          onChange={handleChange}
        />

        <input
          name="interests"
          placeholder="Interests (comma separated, e.g., temples, food, photography)"
          onChange={handleChange}
        />

        <button type="submit">Generate Trip</button>
      </form>

      {/* ✅ Display trip plan */}
      {plan && Array.isArray(plan) && (
        <div className="timeline-container">
          <h2 className="timeline-title">✈️ Your Personalized Trip Itinerary</h2>
          <div className="timeline">
            {plan.map((day, idx) => (
              <div key={idx} className="timeline-item">
                <div className="timeline-dot"></div>
                <div className="timeline-content">
                  <h3 className="day">{day.day}</h3>

                  {/* 🔗 Clickable location that opens in Google Maps */}
                  <p
                    className="location"
                    style={{
                      color: "blue",
                      cursor: "pointer",
                      textDecoration: "underline"
                    }}
                    onClick={() =>
                      window.open(
                        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          day.location
                        )}`,
                        "_blank"
                      )
                    }
                  >
                    {day.location}
                  </p>

                  {/* 🧭 Show distance if Gemini includes it */}
                  {day.distance && (
                    <p className="distance">📏 Distance: {day.distance}</p>
                  )}

                  <p className="activity">🏖️ {day.activity}</p>
                  <p className="notes">{day.notes}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
