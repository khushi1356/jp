// src/pages/ApplicationDetailPage.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

function ApplicationDetailPage() {
  // (1) URL se Application ki ID nikalna
  const { id: applicationId } = useParams();
  const navigate = useNavigate();

  // (2) Memory
  const [application, setApplication] = useState(null);
  const [profile, setProfile] = useState(null); // Freelancer profile ke liye
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Button action ko handle karne ke liye
  const [actionLoading, setActionLoading] = useState(false); 

  // (3) "Smart Check" (useEffect)
  useEffect(() => {
    const fetchApplicationDetails = async () => {
      setLoading(true);
      const token = localStorage.getItem('token');
      try {
        // (4) Backend ko call karein (naye '/api/applications/:id' raaste par)
        const res = await axios.get(
          `http://localhost:5000/api/applications/${applicationId}`,
          { headers: { 'x-auth-token': token } }
        );
        
        // (5) Dono cheezein memory mein save karein
        setApplication(res.data.application);
        setProfile(res.data.freelancerProfile);
        setError(null);

      } catch (err) {
        console.error('Application detail fetch error:', err);
        setError('Application details not found or Access Denied.');
      }
      setLoading(false);
    };

    fetchApplicationDetails();
  }, [applicationId]); // Jab ID badle, tab data firse laao


  // (6) NAYA FUNCTION: STATUS UPDATE KARNE KE LIYE
  const handleUpdateStatus = async (newStatus) => {
    if (actionLoading) return; // Agar pehle se loading hai toh kuch mat karo
    
    // Double check
    if (!window.confirm(`Are you sure you want to ${newStatus.toLowerCase()} this application?`)) {
      return;
    }

    setActionLoading(true);
    const token = localStorage.getItem('token');
    try {
      // (A) Naye PATCH raaste ko call karo
      const res = await axios.patch(
        `http://localhost:5000/api/applications/${applicationId}/status`,
        { status: newStatus }, // Body mein naya status bhejo
        { headers: { 'x-auth-token': token } }
      );

      // (B) Success! Page ki memory (state) ko update karo
      setApplication(res.data); // Server se mila naya application data
      alert(`Application ${newStatus}!`);

    } catch (err) {
      console.error('Status update error:', err.response?.data || err.message);
      alert('Failed to update status. Maybe it was already updated?');
    }
    setActionLoading(false);
  };
  // --- NAYA FUNCTION END ---


  // --- Design (FAISLA) ---

  if (loading) {
    return <div className="p-8 text-center">Loading Application...</div>;
  }
  if (error) {
    return <div className="p-8 text-center text-red-500">{error}</div>;
  }
  if (!application || !profile) {
    return <div className="p-8 text-center">Application data not found.</div>;
  }

  // (7) Jab data mil gaya (Main Design)
  return (
    <div className="max-w-6xl mx-auto p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* --- Column 1: Freelancer Profile --- */}
      <div className="lg:col-span-2">
        <button
          onClick={() => navigate('/received-applications')} // Wapas list par jao
          className="mb-4 text-sm text-blue-600 hover:underline"
        >
          &larr; Back to All Applications
        </button>

        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <div className="p-6">
            <div className="flex items-center mb-6">
              <img 
                src={profile.profilePicture || 'https://via.placeholder.com/100'}
                alt="Profile"
                className="w-24 h-24 rounded-full object-cover mr-6 border-4 border-gray-200"
              />
              <div>
                <h1 className="text-3xl font-bold text-gray-800">{profile.user.name}</h1>
                <p className="text-gray-600">Contact: {profile.contactNumber}</p>
                {profile.portfolioLink && (
                  <a 
                    href={profile.portfolioLink} 
                    target="_blank" rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    View Portfolio
                  </a>
                )}
              </div>
            </div>

            <h2 className="text-xl font-semibold mb-2">Bio</h2>
            <p className="text-gray-700 mb-6">{profile.bio}</p>

            <h2 className="text-xl font-semibold mb-2">Skills</h2>
            <div className="flex flex-wrap gap-2 mb-6">
              {profile.skills.map((skill) => (
                <span key={skill} className="bg-gray-200 text-gray-800 px-3 py-1 rounded-full text-sm">
                  {skill}
                </span>
              ))}
            </div>

            {profile.resume && (
              <a 
                href={profile.resume} 
                target="_blank" rel="noopener noreferrer" 
                className="inline-block px-6 py-2 font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                View Resume
              </a>
            )}
          </div>
        </div>
      </div>

      {/* --- Column 2: Proposal & Actions --- */}
      <div className="lg:col-span-1">
        <div className="bg-white shadow-lg rounded-lg p-6 sticky top-24">
          <h2 className="text-xl font-semibold mb-2">Proposal for:</h2>
          <p className="text-lg text-blue-700 mb-4">{application.post.title}</p>

          <h3 className="text-xl font-semibold mb-2">Proposal Message:</h3>
          <p className="text-gray-700 whitespace-pre-wrap bg-gray-100 p-4 rounded-md">
            {application.proposalMessage}
          </p>

          <hr className="my-6" />

          <h3 className="text-xl font-semibold mb-4">Actions</h3>
          
          {/* Status ke hisab se button dikhao */}
          {application.status === 'Pending' ? (
            <div className="space-y-3">
              <button 
                onClick={() => handleUpdateStatus('Accepted')}
                disabled={actionLoading}
                className="w-full px-4 py-3 font-bold text-white bg-green-500 rounded-lg hover:bg-green-600 disabled:opacity-50"
              >
                {actionLoading ? 'Working...' : 'Approve Application'}
              </button>
              <button 
                onClick={() => handleUpdateStatus('Rejected')}
                disabled={actionLoading}
                className="w-full px-4 py-3 font-bold text-white bg-red-500 rounded-lg hover:bg-red-600 disabled:opacity-50"
              >
                {actionLoading ? 'Working...' : 'Reject Application'}
              </button>
            </div>
          ) : (
            // Agar status 'Pending' nahi hai
            <div className={`p-4 rounded-lg text-center font-semibold ${
              application.status === 'Accepted' 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              Application {application.status}
            </div>
          )}
        </div>
      </div>

    </div>
  );
}

export default ApplicationDetailPage;