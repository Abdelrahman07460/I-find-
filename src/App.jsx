// src/App.jsx
import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Import Pages
import Home from "./pages/Home/Home";
import Courses from "./pages/Courses/Courses";
import About from "./pages/About/About";
import Events from "./pages/Events/Events";
import QA from "./pages/QA/QA";
import Contact from "./pages/Contact/Contact";
import MapPage from "./pages/Map/MapPage";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import Profile from "./pages/Profile/Profile";
import AdminDashboard from "./pages/Admin/AdminDashboard";

// Import Components
import Chatbot from "./components/Chatbot/Chatbot";
import Navigation from "./components/Navigation/Navigation";

function App() {
  return (
    <Router>
      <div style={{ position: "relative" }}>
        {/* WE ADD THE NEW NAVBAR HERE */}
        <Navigation />

        {/* ROUTING SECTION */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/about" element={<About />} />
          <Route path="/events" element={<Events />} />
          <Route path="/qa" element={<QA />} />
          <Route path="/contact" element={<Contact />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/profile" element={<Profile />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>

        <footer>
          <div className="container my-5"></div>
          <div className="bg-body-tertiary">
            <div className="container">
              <p className="p-3 m-0 text-center">
                copyright @ made by Abdelrahman Rashad
              </p>
            </div>
          </div>
        </footer>

        <Chatbot />
      </div>
    </Router>
  );
}

export default App;
