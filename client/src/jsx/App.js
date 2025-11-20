import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import "../css/App.css";

import LoadLoginPage from "./Login.jsx";
import Contact from "./Contact.jsx";
import About from "./About.jsx";
import Dashboard from "./Dashboard.jsx";
import LoadWelcome from "./Welcome.jsx";
import LoadRegisterPage from "./Register.jsx";
import ProtectedRoute from "../ProtectedRoute.jsx"; // ✅ new import

export default function App() {
  const token = localStorage.getItem("ws_token");

  return (
    <Router>
      {/* ✅ Navbar visible only if user logged in */}
      {token && (
        <nav className="NavBar">
          <Link className="home" to="/">Home</Link>
          <Link className="home" to="/dashboard">Dashboard</Link>
          <Link className="home" to="/about">About</Link>
          <Link className="home" to="/contact">Contact</Link>
          <Link
            className="home"
            to="/login"
            onClick={() => {
              localStorage.removeItem("ws_token");
              localStorage.removeItem("ws_user");
            }}
          >
            Logout
          </Link>
        </nav>
      )}

      {/* ✅ Wrap routes */}
      <Routes>
        <Route path="/" element={<LoadWelcome />} />
        <Route path="/login" element={<LoadLoginPage />} />
        <Route path="/register" element={<LoadRegisterPage />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        {/* ✅ Protected Dashboard Route */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}
