import { WiDaySnowWind } from "react-icons/wi";
import { Link, useNavigate } from "react-router-dom";
import React, { useState } from "react";
import api from "../axiosconfig"; // ✅ centralized axios

import "../css/Home.css";
import "../css/Register.css";

export default function LoadRegisterPage() {
  const [Name, setName] = useState("");
  const [Email, setEmail] = useState("");
  const [Password, setPassword] = useState("");
  const [City, setCity] = useState("");
  const [message, setMessage] = useState(""); // ✅ new feedback state
  const navigate = useNavigate();

  async function SendRegisterData(event) {
    event.preventDefault();
    setMessage("");
    document.getElementById("Registerloader").style.display = "block";
    document.getElementById("RegisterButton").style.display = "none";

    try {
      // ✅ Make sure your backend route matches: /api/auth/register OR /auth/register
      const response = await api.post("/auth/register", {
        Username: Email,
        Password,
        Name,
        City,
      });

      console.log("Registration response:", response.data);

      // ✅ Flexible handling based on backend response
      if (response.status === 201 || response.data.status === "created") {
        setMessage("✅ Registration successful! Redirecting...");
        setTimeout(() => navigate("/login"), 2000);
      } else if (response.data.status === "exists") {
        setMessage("⚠️ Profile already exists. Please log in.");
        document.getElementById("Registerloader").style.display = "none";
        document.getElementById("RegisterButton").style.display = "block";
      } else {
        setMessage("❌ Unexpected response from server.");
        document.getElementById("Registerloader").style.display = "none";
        document.getElementById("RegisterButton").style.display = "block";
      }
    } catch (err) {
      console.error("Registration failed:", err);
      setMessage(
        `❌ ${
          err.response?.data?.message || "Network or Server Error. Check logs."
        }`
      );
      document.getElementById("Registerloader").style.display = "none";
      document.getElementById("RegisterButton").style.display = "block";
    }
  }

  return (
    <>
      <div className="background">
        <div className="Welcome-section">
          <div className="welcome-empty-section">
            <WiDaySnowWind className="WeatherIcon" />
          </div>
          <div className="Welcome-heading">
            <div className="heading">
              Welcome to Weather<span style={{ color: "White" }}>Sense</span>
            </div>

            <form className="Registerform" onSubmit={SendRegisterData}>
              <input
                className="RegName"
                type="text"
                placeholder="Name"
                required
                onChange={(e) => setName(e.target.value)}
              />
              <input
                className="RegEmail"
                type="email"
                placeholder="Email"
                required
                onChange={(f) => setEmail(f.target.value)}
              />
              <input
                className="RegPassword"
                type="password"
                placeholder="Password"
                required
                onChange={(f) => setPassword(f.target.value)}
              />
              <input
                className="RegCity"
                type="text"
                placeholder="City"
                required
                onChange={(g) => setCity(g.target.value)}
              />

              {message && (
                <div
                  style={{
                    color:
                      message.includes("✅") || message.includes("⚠️")
                        ? "#00ffb7"
                        : "red",
                    marginBottom: "10px",
                    fontWeight: "500",
                  }}
                >
                  {message}
                </div>
              )}

              <Link to="/login">
                <div className="ProfileExists" id="ProfileExists">
                  Profile already exists. Log in
                </div>
              </Link>

              <input
                className="RegisterButton"
                id="RegisterButton"
                type="submit"
                value={"Submit & Register"}
              />
              <div className="Registerloader" id="Registerloader"></div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
