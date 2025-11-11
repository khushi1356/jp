// src/pages/MyApplicationsPage.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loadingApps, setLoadingApps] = useState(true);
  const navigate = useNavigate();

  // "Smart Check" (useEffect) - Applications laane ke liye
  useEffect(() => {
    const fetchApplications = async () => {
      setLoadingApps(true);
      const token = localStorage.getItem('token');
      try {
        // Naye '/api/applications/submitted' raaste ko call karo
        const appRes = await axios.get(
          'http://localhost:5000/api/applications/submitted',
          { headers: { 'x-auth-token': token } }
        );
        setApplications(appRes.data);
      } catch (error) {
        console.error('Submitted applications laane mein galti hui:', error);
      }
      setLoadingApps(false);
    };

    fetchApplications();
  }, []); // Yeh page load hote hi ek baar chalega

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-blue-600">
          My Submitted Applications
        </h1>
        <button
          onClick={() => navigate('/freelancer-dashboard')} // Dashboard par wapas jao
          className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-100 rounded-full hover:bg-blue-200"
        >
          &larr; Back to Dashboard
        </button>
      </div>

      {/* Applications ki list */}
      {loadingApps ? (
        <p>Loading your applications...</p>
      ) : (
        <div className="space-y-6">
          {applications.length === 0 ? (
            <p className="text-gray-600">You have not applied to any jobs or projects yet.</p>
          ) : (
            // Har application ke liye ek card
            applications.map((app) => (
              <Link
                // Link ko post ke details page par bhejo
                to={`/${app.postType.toLowerCase()}/${app.post._id}`}
                key={app._id}
                className="block bg-white p-6 rounded-lg shadow-lg border border-gray-200 transition-transform duration-200 hover:shadow-xl hover:scale-[1.01]"
              >
                <div className="flex flex-col md:flex-row justify-between">
                  
                  {/* Left Side: Post and Client Info */}
                  <div className="flex items-center">
                    <img 
                      src={app.client.companyLogo || 'https://via.placeholder.com/50'}
                      alt="Client Logo"
                      className="w-12 h-12 rounded-full object-cover mr-4 bg-gray-300"
                    />
                    <div>
                      <p className="text-xl font-semibold text-blue-700">
                        {app.post.title}
                      </p>
                      <p className="text-sm text-gray-600">
                        Applied to: <span className="font-medium">{app.client.name}</span>
                      </p>
                    </div>
                  </div>

                  {/* Right Side: Status */}
                  <div className="flex items-center mt-4 md:mt-0">
                    <span className={`text-lg font-semibold px-4 py-2 rounded-full ${
                      app.status === 'Pending' ? 'bg-yellow-200 text-yellow-800' : 
                      app.status === 'Accepted' ? 'bg-green-200 text-green-800' : 
                      'bg-red-200 text-red-800'
                    }`}>
                      Status: {app.status}
                    </span>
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

export default MyApplicationsPage;