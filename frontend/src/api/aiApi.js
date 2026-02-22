import axios from "axios";

const API_URL = "http://localhost:5000/api/ai/plan";

export const generateTripPlan = (preferences) => axios.post(API_URL, { preferences });

// Auth API functions
export const login = (email, password) => axios.post('http://localhost:5000/api/auth/login', { email, password });
export const signup = (username, email, password) => axios.post('http://localhost:5000/api/auth/register', { username, email, password });

// Itinerary API functions
export const saveItinerary = (itineraryData) => axios.post('http://localhost:5000/api/itineraries', itineraryData);
export const getItineraries = () => axios.get('http://localhost:5000/api/itineraries');
export const getItinerary = (id) => axios.get(`http://localhost:5000/api/itineraries/${id}`);
export const updateItinerary = (id, itineraryData) => axios.put(`http://localhost:5000/api/itineraries/${id}`, itineraryData);
export const deleteItinerary = (id) => axios.delete(`http://localhost:5000/api/itineraries/${id}`);
