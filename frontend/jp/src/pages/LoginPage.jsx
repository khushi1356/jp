// src/pages/LoginPage.jsx

import React from 'react';
// "Memory Box" (useState) ko bulate hain
import { useState } from 'react';
// "Waiter" (axios) ko bulate hain
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// --- NAYI CHEEZ ---
// Hum "Link" ko bulate hain. Yeh '<a>' tag jaisa hota hai
// Yeh user ko ek page se doosre page par le jaata hai bina page reload kiye
import { Link } from 'react-router-dom';


function LoginPage() {
  // 1. "Memory Box" (State) banana
  // Login ke liye bas 2 cheezein chahiye
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const navigate = useNavigate();
  // 2. Yeh function tab chalega jab "Login" button click hoga
  const handleLogin = async (event) => {
    event.preventDefault();
    
    try {
      // 1. Backend ko "Order" (data) bhejo
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email: email,
        password: password,
      });

      // 2. Backend se "Token" aur "User" (Role ke saath) lo
      // (Yaad hai humne backend ko update kiya tha? Ab response aisa dikhega)
      const { token, user } = response.data;

      // 3. "ID Card" (Token) ko user ki "Jaib" (localStorage) mein rakho
      localStorage.setItem('token', token);
      
      // 4. "Smart Faisla" (Decision) Lo
      if (user.role === 'Freelancer') {
        // Agar Freelancer hai, toh "VIP Room F" mein bhejo
        navigate('/freelancer-dashboard');
      } else if (user.role === 'Client') {
        // Agar Client hai, toh "VIP Room C" mein bhejo
        navigate('/client-dashboard');
      } else {
        // Agar kuch gadbad hai (jo honi nahi chahiye)
        alert('User role samajh nahi aaya!');
        navigate('/login'); // Waapas login par bhej do
      }

    } catch (error) {
      // 5. Agar Login fail hua
      console.error('Login fail ho gaya:', error.response.data);
      const errorMsg = error.response.data.msg || "Kuch galti hui";
      alert('Login fail hua: ' + errorMsg);
    }
  };

  // --- YEH HAMARA DESIGN (HTML/JSX) HAI ---
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        
        <h1 className="text-3xl font-bold text-center text-gray-900">
          Login to Your Account
        </h1>

        {/* Hum form ke 'onSubmit' par 'handleLogin' function ko jod rahe hain */}
        <form className="space-y-6" onSubmit={handleLogin}>

          {/* Email Field */}
          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              required
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Password Field */}
          <div>
            <label className="text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              required
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              placeholder="Your Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              className="w-full px-4 py-2 font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Login
            </button>
          </div>
        </form>
        
        {/* --- NAYI CHEEZ --- */}
        {/* User ko Register page par bhejne ka link */}
        <p className="text-sm text-center text-gray-600">
          Don't have an account?{' '}
          <Link to="/register" className="font-medium text-blue-600 hover:underline">
            Sign Up
          </Link>
        </p>
        
      </div>
    </div>
  );
}

export default LoginPage;