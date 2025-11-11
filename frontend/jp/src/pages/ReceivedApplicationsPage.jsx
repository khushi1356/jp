// src/pages/ReceivedApplicationsPage.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom'; // Link ka istemal karenge

function ReceivedApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loadingApps, setLoadingApps] = useState(true);
  const navigate = useNavigate();

  // "Smart Check" (useEffect) - Applications laane ke liye
  useEffect(() => {
    const fetchApplications = async () => {
      setLoadingApps(true);
      const token = localStorage.getItem('token');
      try {
        const appRes = await axios.get(
          'http://localhost:5000/api/applications/received',
          { headers: { 'x-auth-token': token } }
        );
        setApplications(appRes.data);
      } catch (error) {
        console.error('Applications laane mein galti hui:', error);
      }
      setLoadingApps(false);
    };

    fetchApplications();
  }, []); // Yeh page load hote hi ek baar chalega

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-purple-600">
          Received Applications
        </h1>
        <button
          onClick={() => navigate('/client-dashboard')} // Dashboard par wapas jao
          className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-100 rounded-full hover:bg-blue-200"
        >
          &larr; Back to Dashboard
        </button>
      </div>

      {/* Applications ki list */}
      {loadingApps ? (
        <p>Applications load ho rahi hain...</p>
      ) : (
        <div className="space-y-6">
          {applications.length === 0 ? (
            <p className="text-gray-600">Aapko abhi tak koi application nahi mili hai.</p>
          ) : (
            // Har application ke liye ek card
            applications.map((app) => (
              // (Step 3) Yahan hum har item ko Link banayenge
              // Yeh aapke agle sawal (Freelancer ki profile dikhana) ke liye hai
              <Link
                to={`/application/${app._id}`} // (Yeh raasta (route) hum baad mein banayenge)
                key={app._id}
                className="block bg-white p-6 rounded-lg shadow-lg border border-gray-200 transition-transform duration-200 hover:shadow-xl hover:scale-[1.01]"
              >
                {/* Card Header: Post Title */}
                <div className="pb-4 border-b">
                  <p className="text-sm text-gray-500">Proposal for:</p>
                  <span className="text-xl font-semibold text-blue-700">
                    {app.post.title}
                  </span>
                </div>

                {/* Card Body: Applicant Info & Proposal */}
                <div className="flex flex-col md:flex-row mt-4">
                  {/* Applicant Info (Left Side) */}
                  <div className="w-full md:w-1/3 pr-6 border-b md:border-b-0 md:border-r">
                    <div className="flex items-center">
                      <img 
                        src={app.applicant.profilePicture || 'https://via.placeholder.com/50'}
                        alt="Applicant"
                        className="w-12 h-12 rounded-full object-cover mr-3 bg-gray-300"
                      />
                      <div>
                        <p className="font-semibold text-gray-800">{app.applicant.name}</p>
                        <span className={`text-sm font-medium px-2 py-1 rounded-full ${
                          app.status === 'Pending' ? 'bg-yellow-200 text-yellow-800' :
                          'bg-gray-200 text-gray-800' // (Future status ke liye)
                        }`}>
                          {app.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Proposal Message (Right Side) */}
                  <div className="w-full md:w-2/3 pl-0 md:pl-6 mt-4 md:mt-0">
                    <p className="text-gray-700 italic">
                      "{app.proposalMessage.substring(0, 150)}..."
                    </p>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default ReceivedApplicationsPage;