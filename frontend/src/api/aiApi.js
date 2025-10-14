import axios from "axios";

const API_URL = "http://localhost:5000/api/ai/plan";

export const generateTripPlan = (preferences) => axios.post(API_URL, { preferences });
