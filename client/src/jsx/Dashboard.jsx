import React, { useEffect, useState } from "react";
import "../css/dashboard.css";
import api from "../axiosconfig";
import WindGraph from "./Radialbar";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClock } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const [Name, setName] = useState("");
  const [Email, setEmail] = useState("");
  const [Location, setLocation] = useState("");
  const [Temp, setTemp] = useState(20);
  const [TempUnit, setTempUnit] = useState("C");
  const [Cloud, setCloud] = useState(0);
  const [Time, setTime] = useState("");
  const [FeelsLike, setFeelsLike] = useState(20);
  const [FeelsLikeUnit, setFeelsLikeUnit] = useState("C");
  const [Visibility, setVisibility] = useState(70);
  const [UVIndex, setUVIndex] = useState(5);
  const [Longitude, setLongitude] = useState(-113.5);
  const [Latitude, setLatitude] = useState(53.55);
  const [Pressure, setPressure] = useState(5);
  const [PressureUnit, setPressureUnit] = useState("mb");
  const [VisibilityUnit, setVisibilityUnit] = useState("km");
  const [Gust, setGust] = useState(6);
  const [GustUnit, setGustUnit] = useState("mph");
  const [WindUnit, setWindUnit] = useState("mph");
  const [Wind, setWind] = useState(0);
  const [WindDeg, setWindDeg] = useState(270);
  const [WindDir, setWindDir] = useState("N");
  const [Humidity, setHumidity] = useState("N");

  useEffect(() => {
    fetchWeather();
    const interval = setInterval(fetchWeather, 60000);
    const timeInterval = setInterval(() => {
      setTime(getCurrentTime());
    }, 1000);

    return () => {
      clearInterval(interval);
      clearInterval(timeInterval);
    };
  }, []);

  const fetchWeather = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("ws_user"));
      if (!user || !localStorage.getItem("ws_token")) {
        navigate("/login");
        return;
      }

      const res = await api.get(`/weather/current?city=${user.City}`);
      const weather = res.data.data;

      setName(user.Name);
      setEmail(user.Username);
      setLocation(weather.location.name);
      setCloud(weather.current.cloud);
      setTemp(weather.current.temp_c);
      setFeelsLike(weather.current.feelslike_c);
      setGust(weather.current.gust_mph);
      setLatitude(weather.location.lat);
      setLongitude(weather.location.lon);
      setPressure(weather.current.pressure_mb);
      setVisibility(weather.current.vis_km);
      setWind(weather.current.wind_mph);
      setWindDeg(weather.current.wind_degree);
      setWindDir(weather.current.wind_dir);
      setUVIndex(weather.current.uv);
      setHumidity(weather.current.humidity);
      setTime(getCurrentTime());
    } catch (err) {
      console.error("Weather fetch failed:", err);
      if (err.response && err.response.status === 401) {
        localStorage.removeItem("ws_token");
        navigate("/login");
      }
    }
  };

  function getCurrentTime() {
    const t = new Date();
    return `${t.getHours()}:${t.getMinutes()}:${t.getSeconds()}`;
  }

  function PressureChange() {
    if (PressureUnit === "mb") {
      setPressureUnit("in");
      setPressure((Pressure * 0.03937).toFixed(1));
    } else {
      setPressureUnit("mb");
      setPressure((Pressure / 0.03937).toFixed(1));
    }
  }

  function VisibilityChange() {
    if (VisibilityUnit === "km") {
      setVisibilityUnit("mile");
      setVisibility((Visibility * 0.62137119).toFixed(1));
    } else {
      setVisibilityUnit("km");
      setVisibility((Visibility / 0.62137119).toFixed(1));
    }
  }

  function GustChange() {
    if (GustUnit === "mph") {
      setGustUnit("kph");
      setGust((Gust * 1.609).toFixed(1));
    } else {
      setGustUnit("mph");
      setGust((Gust / 1.609).toFixed(1));
    }
  }

  function WindChange() {
    if (WindUnit === "mph") {
      setWindUnit("kph");
      setWind((Wind * 1.609).toFixed(1));
    } else {
      setWindUnit("mph");
      setWind((Wind / 1.609).toFixed(1));
    }
  }

  function changeTempUnit() {
    if (TempUnit === "C") {
      setTempUnit("F");
      setFeelsLikeUnit("F");
      setTemp(((Temp * 9) / 5 + 32).toFixed(1));
      setFeelsLike(((FeelsLike * 9) / 5 + 32).toFixed(1));
    } else {
      setTempUnit("C");
      setFeelsLikeUnit("C");
      setTemp((((Temp - 32) * 5) / 9).toFixed(1));
      setFeelsLike((((FeelsLike - 32) * 5) / 9).toFixed(1));
    }
  }

  return (
    <>
      <div className="dash-background">
        <div className="dash-section">
          <div className="dash-left-section">
            <div className="Time-Section">
              <div className="Time">
                <FontAwesomeIcon icon={faClock} size="xl" style={{ color: "White" }} />
                {` ${Time}`}
              </div>
              <div className="Location">{Location}</div>
              <div className="Latitude">{`Latitude: ${Latitude}`}</div>
              <div className="Longitude">{`Longitude: ${Longitude}`}</div>
              <div className="Temperature" onClick={changeTempUnit}>
                <div className="tempVal">{`${Temp}°`}</div>
                <div className="tempUnit"> {TempUnit}</div>
              </div>
              <div className="feels-like">{`Feels like ${FeelsLike}°${FeelsLikeUnit}`}</div>
            </div>

            <div className="Other-Weather-Section">
              <div className="Pressure">
                <div>Pressure </div>
                <div className="unit" onClick={PressureChange}>{PressureUnit}</div>
                <div>{Pressure}</div>
              </div>

              <div className="Visibility">
                <div>Visibility</div>
                <div className="unit" onClick={VisibilityChange}>{VisibilityUnit}</div>
                <div>{Visibility}</div>
              </div>

              <div className="Gust">
                <div>WindGust</div>
                <div className="unit" onClick={GustChange}>{GustUnit}</div>
                <div>{Gust}</div>
              </div>
            </div>
          </div>

          <div className="dash-right-section">
            <div className="dash-right-content">
              <div className="daily-right-top-section">
                <div className="UserDetails">
                  Hi {Name}, logged in as {Email}
                </div>
                <div className="Wind" onClick={WindChange}>
                  Wind: {Wind} {WindUnit} @ {WindDeg}°{WindDir}
                </div>
                <div className="VisibNuvIndex-name">
                  <div className="Cloud">Chances of Cloud</div>
                  <div className="UV">
                    UV Index <br />(1 - 11)
                  </div>
                </div>
              </div>

              <div className="dash-right-bottom-section">
                <div className="thermom-section-left">
                  <div className="thermom" style={{ height: `${Cloud}%` }}></div>
                </div>

                <div className="WindGraph">
                  <WindGraph val1={Humidity} />
                </div>

                <div className="thermom-section-right">
                  <div className="thermom" style={{ height: `${UVIndex / 0.11}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Dashboard;
