import React from "react";
import { Navigate } from "react-router-dom";

// ✅ This component ensures only authenticated users can access protected routes
export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("ws_token");
  if (!token) {
    // 🚫 No token → redirect to login
    return <Navigate to="/login" replace />;
  }
  return children; // ✅ valid user → show component
}
