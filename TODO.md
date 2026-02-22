# TODO: Add User Accounts, Interactive Map, and Budget Features to AI Trip Planner

## 1. Backend Setup
- [x] Add MongoDB connection to server.js
- [x] Create User model (models/User.js)
- [x] Create Itinerary model (models/Itinerary.js)
- [x] Create auth routes (routes/authRoutes.js) for signup/login
- [x] Create itinerary routes (routes/itineraryRoutes.js) for save/list/edit/delete
- [x] Add JWT middleware for protected routes
- [x] Update server.js to include new routes and middleware

## 2. Modify Trip Planning for Budget
- [x] Update geminiHelper.js to include budget in prompt and output hotel suggestions/costs
- [x] Update aiRoutes.js to handle budget in preferences

## 3. Frontend Routing and Auth
- [x] Install react-router-dom (already in package.json)
- [x] Update App.jsx to include routing (Home, Login, Signup, Itineraries, etc.)
- [x] Create Auth components (Login.jsx, Signup.jsx)
- [x] Add authentication context/state management

## 4. Itinerary Management Frontend
- [x] Create ItineraryList component to view saved itineraries (Itineraries.jsx)
- [x] Create ItineraryEditor component to edit plans (ItineraryEditor.jsx)
- [x] Update TripPlannerForm to include budget input and save option
- [x] Update api/aiApi.js to include auth and itinerary endpoints

## 5. Interactive Map View
- [x] Create MapView component using Leaflet
- [x] Integrate MapView into trip display to show markers, routes, distances

## 6. Final Integration
- [x] Update Home.jsx to include navigation and conditional rendering based on auth
- [x] Ensure all components work together
- [x] Test the complete application (user requested no testing)
