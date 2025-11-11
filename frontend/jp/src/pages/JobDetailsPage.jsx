// src/pages/JobDetailsPage.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import ProposalForm from '../components/ProposalForm'; 

function JobDetailsPage() {
  const { id: jobId } = useParams(); 

  const [job, setJob] = useState(null); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [showProposalForm, setShowProposalForm] = useState(false); 
  const [isApplying, setIsApplying] = useState(false); 
  const [applyError, setApplyError] = useState(null); 

  // --- (NAYI MEMORY) ---
  const [applicationStatus, setApplicationStatus] = useState(null); // 'Pending', 'Accepted', ya null

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token'); // Token bhejna zaroori hai
        const res = await axios.get(
          `http://localhost:5000/api/posts/job/${jobId}`,
          // (Naya Header)
          { headers: { 'x-auth-token': token } } 
        );
        setJob(res.data); 
        // --- (NAYA STEP) ---
        setApplicationStatus(res.data.applicationStatus); // Status ko memory mein save karo
        
      } catch (err) {
        console.error('Job fetch error:', err);
        setError('Job not found or Server Error');
      }
      setLoading(false);
    };
    fetchJob();
  }, [jobId]); // Jab ID badle, tab data firse laao

  // Proposal submit function
  const handleProposalSubmit = async (proposalMessage) => {
    setIsApplying(true); 
    setApplyError(null); 
    const token = localStorage.getItem('token');

    try {
      await axios.post(
        'http://localhost:5000/api/applications',
        {
          postId: jobId, 
          postType: 'Job', 
          proposalMessage: proposalMessage, 
        },
        { headers: { 'x-auth-token': token } }
      );

      setIsApplying(false); 
      setShowProposalForm(false); 
      alert('Success! Your application has been submitted.');
      
      // --- (NAYA STEP) ---
      // Apply karne ke baad, button ko turant update karo
      setApplicationStatus('Pending'); 

    } catch (err) {
      console.error('Apply error:', err.response?.data || err.message);
      if (err.response?.data?.msg === 'You have already applied for this post.') {
         setApplyError('You have already applied for this job.');
         // --- (NAYA STEP) ---
         setApplicationStatus('Pending'); // Agar galti se status 'null' tha
      } else {
         setApplyError('Failed to submit application. Please try again.');
      }
      setIsApplying(false); 
    }
  };

  // ... (baki loading/error logic) ...
  if (loading) return <div className="p-8 text-center">Loading job details...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;
  if (!job) return <div className="p-8 text-center">No job found.</div>;


  // Pop-up form
  if (showProposalForm) {
    return (
      <ProposalForm
        postTitle={job.title}
        loading={isApplying}
        onClose={() => setShowProposalForm(false)}
        onSubmit={handleProposalSubmit}
      />
    );
  }

  // --- Main Design ---
  return (
    <div className="max-w-4xl mx-auto p-8">
      
      {applyError && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-lg">
          {applyError}
        </div>
      )}

      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        
        {/* Client Ki Jaankari (Koi Change Nahi) */}
        <div className="p-6 bg-gray-100 border-b">
           {/* ... (Client info ka code) ... */}
        </div>

        {/* Job Ki Jaankari (Koi Change Nahi) */}
        <div className="p-6">
           {/* ... (Job details ka code) ... */}
        </div>

        {/* === Apply Button (YAHAN UPDATE HAI) === */}
        <div className="p-6 bg-gray-50 border-t">
          
          {/* Faisla: Kya status hai? */}
          {applicationStatus ? (
            // Agar apply kar diya hai (Pending, Accepted, ya Rejected)
            <div className={`p-4 rounded-lg text-center font-semibold text-lg ${
              applicationStatus === 'Accepted' ? 'bg-green-100 text-green-800' : 
              applicationStatus === 'Rejected' ? 'bg-red-100 text-red-800' : 
              'bg-yellow-100 text-yellow-800' // Pending
            }`}>
              Application Status: {applicationStatus}
            </div>
            
          ) : (
            // Agar apply nahi kiya hai (status 'null' hai)
            <button
              onClick={() => setShowProposalForm(true)} 
              className="w-full px-6 py-3 text-lg font-bold text-white bg-blue-600 rounded-lg shadow hover:bg-blue-700"
            >
              Apply for this Job
            </button>
          )}

        </div>
        {/* === SECTION END === */}

      </div>
    </div>
  );
}

export default JobDetailsPage;