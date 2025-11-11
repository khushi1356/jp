// src/components/ClientProfileForm.jsx

import React, { useState } from 'react';
import axios from 'axios';

// Yeh function humein Dashboard se milega
function ClientProfileForm({ onProfileCreate }) {
  
  // 1. "Memory Box" (State) banana
  const [contactNumber, setContactNumber] = useState('');
  const [bio, setBio] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState(''); // Optional
  const [error, setError] = useState('');

  
  // 2. Form Submit (Save) hone par yeh function chalega
  const handleSubmit = async (event) => {
    event.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) {
      setError('Aap logged in nahi hain!');
      return;
    }

    // 3. "Waiter" (axios) ko bulana
    try {
      // Backend ke 'POST /api/profile' waale "Receptionist" ko data bhejo
      // (Raasta (route) wahi same hai, backend 'role' ke hisaab se data save kar lega)
      const response = await axios.post(
        'http://localhost:5000/api/profile',
        {
          contactNumber,
          bio,
          companyName,
          companyWebsite,
        },
        {
          headers: { 'x-auth-token': token }, // "Guard" ko "ID Card" dikhaya
        }
      );

      // 4. Agar profile ban gayi
      alert('Profile successfully ban gayi!');
      onProfileCreate(response.data); // Dashboard ko "refresh" karo

    } catch (err) {
      // 5. Agar koi galti hui
      console.error(err);
      const errorMsg = err.response.data.errors ? err.response.data.errors[0].msg : 'Kuch galti hui';
      setError(errorMsg);
    }
  };


  // --- YEH HAMARA DESIGN (FORM) HAI ---
  return (
    <div className="w-full max-w-lg p-8 space-y-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-center">
        Apni Client Profile Banao
      </h2>
      <p className="text-center text-gray-600">
        Profile banane ke baad hi aap jobs post kar paayenge.
      </p>

      <form className="space-y-6" onSubmit={handleSubmit}>
        
        {/* Contact Number Field */}
        <div>
          <label className="text-sm font-medium text-gray-700">Contact Number*</label>
          <input
            type="text"
            required
            className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
            placeholder="Aapka phone number"
            value={contactNumber}
            onChange={(e) => setContactNumber(e.target.value)}
          />
        </div>

        {/* Bio Field */}
        <div>
          <label className="text-sm font-medium text-gray-700">Company Ke Baare Mein (Bio)*</label>
          <textarea
            required
            rows="3"
            className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
            placeholder="Hum ek startup hain jo..."
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          ></textarea>
        </div>

        {/* Company Name Field */}
        <div>
          <label className="text-sm font-medium text-gray-700">Company Name*</label>
          <input
            type="text"
            required
            className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
            placeholder="Aapki company ka naam"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
          />
        </div>

        {/* Company Website Field (Optional) */}
        <div>
          <label className="text-sm font-medium text-gray-700">Company Website (Optional)</label>
          <input
            type="text"
            className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
            placeholder="https://company.com"
            value={companyWebsite}
            onChange={(e) => setCompanyWebsite(e.target.value)}
          />
        </div>

        {/* Error Message Dikhane Ki Jagah */}
        {error && (
          <p className="text-sm text-center text-red-600">{error}</p>
        )}

        {/* Submit Button */}
        <div>
          <button
            type="submit"
            className="w-full px-4 py-2 font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
          >
            Save Profile
          </button>
        </div>
      </form>
    </div>
  );
}

export default ClientProfileForm;