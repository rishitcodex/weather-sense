const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());

// 🧠 AUTH SERVICE
app.use(
  "/api/auth",
  createProxyMiddleware({
    target: "http://auth-service:5001", // Internal Docker name
    changeOrigin: true,
    pathRewrite: { "^/api/auth": "" }, // ✅ removes "/api/auth"
  })
);

// 🌦 WEATHER SERVICE
app.use(
  "/api/weather",
  createProxyMiddleware({
    target: "http://weather-service:5002",
    changeOrigin: true,
    pathRewrite: { "^/api/weather": "" },
  })
);

// 📢 NOTIFICATIONS SERVICE
app.use(
  "/api/notifications",
  createProxyMiddleware({
    target: "http://notifications-service:5003",
    changeOrigin: true,
    pathRewrite: { "^/api/notifications": "" },
  })
);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 API Gateway running on port ${PORT}`));
