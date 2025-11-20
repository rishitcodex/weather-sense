import { WiDaySnowWind } from "react-icons/wi";
import { Link, useNavigate } from "react-router-dom";
import React, { useState } from "react";
import api from "../axiosconfig"; // ✅ centralized axios

import "../css/Home.css";
import "../css/Login.css";

export default function LoadLoginPage() {
  const [Username, setUsername] = useState("");
  const [Password, setPassword] = useState("");
  const navigate = useNavigate();

  async function SendLoginData(event) {
    event.preventDefault();
    document.getElementById("Loginloader").style.display = "block";
    document.getElementById("Submit").style.display = "none";
    document.getElementById("Register").style.display = "none";

    try {
      const response = await api.post("/auth/login", { Username, Password });

      if (response.data.status === "successful") {
        // ✅ Save token & user info
        localStorage.setItem("ws_token", response.data.token);
        localStorage.setItem(
          "ws_user",
          JSON.stringify({
            Username: response.data.Username,
            Name: response.data.Name,
            City: response.data.City,
          })
        );

        // ✅ Add user to active users
        await api.post("/auth/activeUsers", { Username });

        navigate("/dashboard");
      } else {
        document.getElementById("IncorrectIdPwd").style.display = "block";
        document.getElementById("Loginloader").style.display = "none";
        document.getElementById("Submit").style.display = "block";
        document.getElementById("Register").style.display = "block";
      }
    } catch (err) {
      console.error("Login failed:", err);
      document.getElementById("IncorrectIdPwd").style.display = "block";
      document.getElementById("Loginloader").style.display = "none";
      document.getElementById("Submit").style.display = "block";
      document.getElementById("Register").style.display = "block";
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
            <form className="Loginform" onSubmit={SendLoginData}>
              <input
                className="LoginUsername"
                type="text"
                placeholder="Username"
                required
                onChange={(e) => setUsername(e.target.value)}
              />
              <input
                className="LoginPassword"
                type="password"
                placeholder="Password"
                required
                onChange={(b) => setPassword(b.target.value)}
              />
              <div className="IncorrectIdPwd" id="IncorrectIdPwd">
                Incorrect Username or password
              </div>
              <input className="Submit" id="Submit" type="submit" />
              <Link to="/register">
                <div className="Register" id="Register">
                  Not a member? Sign In
                </div>
              </Link>
              <div className="Loginloader" id="Loginloader"></div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
