// src/components/ProtectedRoute.jsx

import React from 'react';
// --- NAYI CHEEZ ---
// 'Navigate' ek "automatic dhakka dene" waala component hai
import { Navigate } from 'react-router-dom';

// Yeh 'children' woh page hai jisko hum protect karna chahte hain (jaise hamara DashboardPage)
function ProtectedRoute({ children }) {
  
  // 1. "Pehredaar" (Guard) user ki "Jaib" (localStorage) check kar raha hai
  const token = localStorage.getItem('token');

  // 2. Faisla (Decision)
  if (!token) {
    // Agar "ID Card" (token) NAHI mila...
    // ...toh user ko "Login Page" par "dhakka de do" (redirect)
    return <Navigate to="/login" />;
  }

  // 3. Agar "ID Card" (token) MIL GAYA...
  // ...toh "VIP Room" (children, yaani DashboardPage) ko dikha do.
  return children;
}

export default ProtectedRoute;