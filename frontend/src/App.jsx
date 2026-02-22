import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Itineraries from "./pages/Itineraries";
import ItineraryEditor from "./pages/ItineraryEditor";
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/itineraries" element={<Itineraries />} />
          <Route path="/itinerary/:id" element={<ItineraryEditor />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
