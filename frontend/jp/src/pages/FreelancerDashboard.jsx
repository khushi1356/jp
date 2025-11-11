// src/pages/FreelancerDashboard.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import FreelancerProfileForm from '../components/FreelancerProfileForm';
import { useNavigate } from 'react-router-dom';
import GigForm from '../components/GigForm';
// --- (STEP 1: NAYA IMPORT) ---
import FreelancerProfileEditForm from '../components/FreelancerProfileEditForm'; // Edit form ko import karo
import { Link } from 'react-router-dom';

function FreelancerDashboard() {
  // Purani "Memory Box"
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [showGigForm, setShowGigForm] = useState(false); 
  
  // --- (STEP 2: NAYI MEMORY BOX) ---
  // Edit form ko dikhane ke liye
  const [showEditForm, setShowEditForm] = useState(false);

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

  // Projects/Jobs laane ke liye (useEffect) - (Koi Change Nahi)
  useEffect(() => {
    if (!loading && profile) {
      const fetchPosts = async () => {
        setLoadingPosts(true); 
        try {
          const projectRes = await axios.get('http://localhost:5000/api/posts/project');
          setProjects(projectRes.data); 
          const jobRes = await axios.get('http://localhost:5000/api/posts/job');
          setJobs(jobRes.data); 
        } catch (error) { console.error('Projects ya Jobs laane mein galti hui:', error); }
        setLoadingPosts(false); 
      };
      fetchPosts();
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

  // --- (STEP 3: NAYA FUNCTION) ---
  // Jab profile update ho, tab yeh chalega
  const handleProfileUpdateSuccess = (updatedProfile) => {
    setProfile(updatedProfile); // Dashboard ki profile memory update karo
    setShowEditForm(false); // Edit form band karo
  };

  // --- YEH HAMARA DESIGN (FAISLA) HAI ---

  // 1. Loading... (Koi Change Nahi)
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
A  }

  // 2. Profile nahi mili... (Koi Change Nahi)
  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <FreelancerProfileForm onProfileCreate={onProfileCreated} />
      </div>
    );
  }

  // 3. Gig Form dikhana... (Koi Change Nahi)
  if (showGigForm) {
    return (
      <GigForm 
        onClose={() => setShowGigForm(false)} 
      />
    );
  }
  
  // --- (STEP 4: NAYA FAISLA) ---
  // 4. Agar user "Edit Form" dekhna chahta hai...
  if (showEditForm) {
    return (
      <FreelancerProfileEditForm 
        profile={profile} // Purana data form ko do
        onClose={() => setShowEditForm(false)} // Band karne ka function
        onProfileUpdate={handleProfileUpdateSuccess} // Update ka function
      />
    );
  }

  // 5. Main Dashboard
  return (
    <div className="relative p-8 max-w-6xl mx-auto"> 
      <button 
        onClick={handleLogout} 
        className="absolute top-8 right-8 px-4 py-2 text-white bg-red-500 rounded"
      >
        Logout
      </button>

      {/* Header aur Create Gig Button (Koi Change Nahi) */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-green-600">
          Welcome, {profile.user.name}!
        </h1>
        <button
          onClick={() => setShowGigForm(true)}
          className="px-5 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 font-semibold"
        >
          + Create New Gig
        </button>
      </div>
      
      {/* --- (STEP 5: NAYA BUTTON AUR DESIGN) --- */}
      <div className="mt-6 p-4 bg-gray-100 rounded shadow">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-semibold">Aapki Profile:</h2>
          <button
            onClick={() => setShowEditForm(true)} // Click karne par Edit Form dikhao
            className="px-4 py-1 text-sm font-medium text-blue-600 bg-blue-100 rounded-full hover:bg-blue-200"
          >
            Edit Profile
          </button>
        </div>
        {/* Profile Image (Logo) */}
        <div className="flex items-center mt-4">
          <img 
            src={profile.profilePicture} // Ab 'profilePicture' field hai
            alt="Profile"
            className="w-16 h-16 rounded-full object-cover mr-4"
          />
          <div>
            <p><strong>Contact:</strong> {profile.contactNumber}</p>
            <p><strong>Skills:</strong> {profile.skills.join(', ')}</p>
          </div>
        </div>
      	<p className="mt-2"><strong>Bio:</strong> {profile.bio}</p>
        {profile.resume && (
          <a 
            href={profile.resume} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="inline-block mt-2 text-blue-600 font-semibold hover:underline"
          >
            View Your Resume
          </a>
        )}
      </div>
      {/* --- SECTION END --- */}
<Link 
        to="/my-applications"
        className="inline-block mb-6 px-6 py-2 text-lg font-semibold text-white bg-purple-600 rounded-lg shadow hover:bg-purple-700"
      >
        View My Applications
      </Link>

      {/* Projects & Jobs List (Pehle jaisa hi, attractive card wala) */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* === COLUMN 1: PROJECTS LIST (NAYA CARD DESIGN) === */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-2xl font-bold mb-4 text-blue-600">
            Available Projects
          </h2>
          {loadingPosts ? (
            <p>Projects load ho rahe hain...</p>
          ) : (
            <div className="space-y-4">
              {projects.map((project) => (
                // --- (LINK YAHAN ADD KIYA) ---
                <Link 
                  to={`/project/${project._id}`} // Naye details page ka raasta
                  key={project._id} 
                  className="block p-4 border rounded-lg shadow-sm transition-transform duration-200 hover:shadow-md hover:scale-[1.02]"
                >
                  {/* --- Client Info (Logo ke sath) --- */}
                  <div className="flex items-center mb-2">
                    <img 
                      src={project.client.companyLogo || 'https://via.placeholder.com/40'} 
                      alt="Client Logo"
                      className="w-10 h-10 rounded-full object-cover mr-3"
                    />
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Posted by:</h4>
                      <p className="font-semibold text-gray-800">{project.client.name}</p>
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-semibold text-blue-700 mt-3">{project.title}</h3>
                  <p className="my-2 text-gray-700">{project.description.substring(0, 100)}...</p>
                  <p className="font-bold text-green-600">
                    Budget: Rs. {project.budget} ({project.budgetType})
                  </p>
                  <div className="mt-2">
                    {project.skillsRequired.map((skill) => (
                      <span key={skill} className="bg-gray-200 text-gray-800 px-2 py-1 rounded-full text-xs mr-2">
                        {skill}
                      </span>
                    ))}
                  </div>
                </Link> // --- (LINK YAHAN BAND HUA) ---
              ))}
              {projects.length === 0 && <p>Abhi koi naya project nahi hai.</p>}
            </div>
          )}
        </div>

    {/* === COLUMN 2: JOBS LIST (YAHAN UPDATE HAI) === */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-2xl font-bold mb-4 text-green-600">
            Available Jobs
          </h2>
          {loadingPosts ? (
            <p>Jobs load ho rahe hain...</p>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                // --- (STEP 2: LINK ADD KIYA) ---
                // Ab yeh pura div ek Link hai
                <Link 
                  to={`/job/${job._id}`} // Naye details page ka raasta
                  key={job._id} 
                  className="block p-4 border rounded-lg shadow-sm transition-transform duration-200 hover:shadow-md hover:scale-[1.02]"
                >
                  {/* --- Client Info (Logo ke sath) --- */}
                  <div className="flex items-center mb-2">
                    <img 
                      src={job.client.companyLogo || 'https://via.placeholder.com/40'} 
                      alt="Client Logo"
                      className="w-10 h-10 rounded-full object-cover mr-3"
                    />
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Company:</h4>
                      <p className="font-semibold text-gray-800">{job.client.name}</p>
                    </div>
                  </div>
                  {/* --- End Client Info --- */}

                  <h3 className="text-xl font-semibold text-green-700 mt-3">{job.title}</h3>
                  <p className="my-2 text-gray-700">{job.description.substring(0, 100)}...</p>
                  <p className="font-bold">Salary: {job.salary}</p>
                  <span className="bg-yellow-200 text-yellow-800 px-2 py-1 rounded-full text-xs mr-2">
                    {job.jobType}
                  </span>
                  <span className="bg-indigo-200 text-indigo-800 px-2 py-1 rounded-full text-xs">
                    {job.location}
                  </span>
                </Link> // --- (LINK YAHAN BAND HUA) ---
              ))}
              {jobs.length === 0 && <p>Abhi koi nayi job nahi hai.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default FreelancerDashboard;