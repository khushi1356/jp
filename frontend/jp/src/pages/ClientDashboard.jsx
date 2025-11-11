// src/pages/ClientDashboard.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom'; 

import ClientProfileForm from '../components/ClientProfileForm';
import ProjectForm from '../components/ProjectForm';
import JobForm from '../components/JobForm';
import ClientProfileEditForm from '../components/ClientProfileEditForm'; 

function ClientDashboard() {
  // Purani "Memory Box"
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState('none');
  const [gigs, setGigs] = useState([]);
  const [loadingGigs, setLoadingGigs] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);

  // --- (Applications wala 'useState' HATA diya) ---

  const navigate = useNavigate();

  // Profile check (useEffect) - (Koi Change Nahi)
  useEffect(() => {
    const checkProfile = async () => {
      const token = localStorage.getItem('token');
      if (!token) { navigate('/login'); return; }
      try {
        const response = await axios.get(
          'http://localhost:5000/api/profile/me',
          { headers: { 'x-auth-token': token } }
        );
        setProfile(response.data);
      } catch (error) {
        if (error.response && error.response.status === 404) {
          setProfile(null);
        } else { console.error('Error fetching profile:', error); }
      }
      setLoading(false);
    };
    checkProfile();
  }, [navigate]);

  // Gigs laane ke liye (useEffect)
  useEffect(() => {
    if (!loading && profile) {
      
      // 1. Gigs laane wala function (Pehle se tha)
      const fetchGigs = async () => {
        setLoadingGigs(true);
        try {
          const gigRes = await axios.get('http://localhost:5000/api/gigs');
          setGigs(gigRes.data); 
        } catch (error) { console.error('Gigs laane mein galti hui:', error); }
        setLoadingGigs(false);
      };

      // --- (Applications laane wala function HATA diya) ---

      fetchGigs();
    }
  }, [profile, loading]); 

  // Baki Functions (Koi Change Nahi)
  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };
  const onProfileCreated = (newProfile) => {
    setProfile(newProfile);
  };
  const handlePostSuccess = () => {
    setShowForm('none'); 
  };
  const handleProfileUpdateSuccess = (updatedProfile) => {
    setProfile(updatedProfile); 
    setShowEditForm(false); 
  };


  // --- YEH HAMARA DESIGN (FAISLA) HAI ---

  // 1. Loading... (Koi Change Nahi)
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  // 2. Profile NAHI mili... (Koi Change Nahi)
  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <ClientProfileForm onProfileCreate={onProfileCreated} />
      </div>
    );
  }

  // 3. Edit Form dikhana... (Koi Change Nahi)
  if (showEditForm) {
    return (
      <ClientProfileEditForm 
        profile={profile} 
        onClose={() => setShowEditForm(false)} 
        onProfileUpdate={handleProfileUpdateSuccess} 
      />
    );
  }

  // 4. Main Dashboard
  return (
    <div className="p-8 max-w-7xl mx-auto"> 
      <button 
        onClick={handleLogout} 
        className="absolute top-4 right-4 px-4 py-2 text-white bg-red-500 rounded"
      >
        Logout
      </button>

      <h1 className="text-3xl font-bold text-green-600">
        Welcome, {profile.user.name}! (Client Dashboard)
      </h1>
      
      {/* Profile Details (Koi Change Nahi) */}
      <div className="mt-6 p-4 bg-gray-100 rounded shadow">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-semibold">Aapki Profile Details:</h2>
          <button
            onClick={() => setShowEditForm(true)}
            className="px-4 py-1 text-sm font-medium text-blue-600 bg-blue-100 rounded-full hover:bg-blue-200"
          >
            Edit Profile
          </button>
        </div>
        <div className="flex items-center mt-4">
          <img 
            src={profile.companyLogo || 'https://via.placeholder.com/60'} 
            alt="Company Logo"
            className="w-16 h-16 rounded-full object-cover mr-4 bg-gray-300"
          />
          <div>
            <p><strong>Company:</strong> {profile.companyName}</p>
            <p><strong>Contact:</strong> {profile.contactNumber}</p>
          </div>
        </div>
      </div>

      {/* --- (YAHAN NAYA BUTTON ADD KIYA HAI) --- */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => setShowForm('project')} 
          className="px-6 py-3 font-bold text-white bg-blue-600 rounded-lg shadow hover:bg-blue-700"
        >
          Post a New Project
        </button>
        <button
          onClick={() => setShowForm('job')} 
          className="px-6 py-3 font-bold text-white bg-green-600 rounded-lg shadow hover:bg-green-700"
        >
          Post a New Job
        </button>
        {/* Naya Link/Button */}
        <Link 
          to="/received-applications"
          className="flex items-center justify-center px-6 py-3 font-bold text-white bg-purple-600 rounded-lg shadow hover:bg-purple-700"
        >
          View Received Applications
        </Link>
      </div>

      {/* "Form Dikhane ki Jagah" (Koi Change Nahi) */}
      <div className="mt-8">
        {/* ... (Form dikhane ka logic) ... */}
      </div>
      
      {/* --- (Received Applications wala pura section HATA diya) --- */}

      {/* Gig List Section (Pehle jaisa hi) */}
      <hr className="my-12 border-t-2 border-gray-200" />
      <div className="mt-8">
        <h2 className="text-3xl font-bold mb-6 text-indigo-600">
          Browse Freelancer Gigs (Services)
        </h2>
        {/* ... (Gigs ki list) ... */}
      </div>

    </div>
  );
}

export default ClientDashboard;