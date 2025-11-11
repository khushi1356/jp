// src/components/JobForm.jsx

import React, { useState } from 'react';
import axios from 'axios';

// Yeh function humein Dashboard se milega
function JobForm({ onPostSuccess }) {
  
  // 1. "Memory Box" (State) banana
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillsRequired, setSkillsRequired] = useState('');
  const [jobType, setJobType] = useState('Full-time'); // Default
  const [salary, setSalary] = useState('');
  const [location, setLocation] = useState('Remote'); // Default
  const [experienceRequired, setExperienceRequired] = useState('');
  const [educationRequired, setEducationRequired] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  
  // 2. Form Submit (Save) hone par yeh function chalega
  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    // 3. "ID Card" (Token) nikalo
    const token = localStorage.getItem('token');
    if (!token) {
      setError('Aap logged in nahi hain!');
      setLoading(false);
      return;
    }

    // 4. "Waiter" (axios) ko bulana
    try {
      await axios.post(
        'http://localhost:5000/api/posts/job', // "Job" waale receptionist ke paas
        {
          title,
          description,
          skillsRequired, // "React,Node" string
          jobType,
          salary,
          location,
          experienceRequired: experienceRequired || undefined,
          educationRequired: educationRequired || undefined,
          contactEmail: contactEmail || undefined,
        },
        {
          headers: { 'x-auth-token': token }, // "Guard" ko ID Card dikhaya
        }
      );

      // 5. Agar job post ho gayi
      setLoading(false);
      alert('Job successfully post ho gayi!');
      onPostSuccess(); // Dashboard ko batao ki "kaam ho gaya, form band kar do"

    } catch (err) {
      // 6. Agar koi galti hui
      setLoading(false);
      console.error(err);
      const errorMsg = err.response.data.errors ? err.response.data.errors[0].msg : 'Kuch galti hui';
      setError(errorMsg);
    }
  };


  // --- YEH HAMARA DESIGN (FORM) HAI ---
  return (
    <div className="w-full max-w-xl p-8 space-y-6 bg-white rounded-lg shadow-md mt-6">
      <h2 className="text-2xl font-bold text-center">
        Nayi Job Post Karo
      </h2>

      <form className="space-y-4" onSubmit={handleSubmit}>
        
        {/* Title Field */}
        <div>
          <label className="text-sm font-medium text-gray-700">Job Title*</label>
          <input
            type="text"
            required
            className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* Description Field */}
        <div>
          <label className="text-sm font-medium text-gray-700">Job Description*</label>
          <textarea
            required
            rows="4"
            className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          ></textarea>
        </div>

        {/* Skills Field */}
        <div>
          <label className="text-sm font-medium text-gray-700">Skills Zaroori Hain*</label>
          <input
            type="text"
            required
            className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
            placeholder="Jaise: React, Redux, Git"
            value={skillsRequired}
            onChange={(e) => setSkillsRequired(e.target.value)}
          />
          <p className="text-xs text-gray-500 mt-1">Skills ke beech (,) comma lagayein.</p>
        </div>

        {/* Job Type & Location */}
        <div className="flex space-x-4">
          <div className="flex-1">
            <label className="text-sm font-medium text-gray-700">Job Type*</label>
            <select
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
            >
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Internship">Internship</option>
            </select>
          </div>
          <div className="flex-1">
            <label className="text-sm font-medium text-gray-700">Location*</label>
            <select
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            >
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>
        </div>
        
        {/* Salary Field */}
        <div>
          <label className="text-sm font-medium text-gray-700">Salary (Text)*</label>
          <input
            type="text"
            required
            className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
            placeholder="Jaise: 40,000 per month ya 5 LPA"
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
          />
        </div>

        {/* Experience & Education (Optional) */}
        <div className="flex space-x-4">
          <div className="flex-1">
            <label className="text-sm font-medium text-gray-700">Experience (Optional)</label>
            <input
              type="text"
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
              placeholder="Jaise: 2+ Years"
              value={experienceRequired}
              onChange={(e) => setExperienceRequired(e.target.value)}
            />
          </div>
          <div className="flex-1">
            <label className="text-sm font-medium text-gray-700">Education (Optional)</label>
            <input
              type="text"
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
              placeholder="Jaise: B.Tech in CS"
              value={educationRequired}
              onChange={(e) => setEducationRequired(e.target.value)}
            />
          </div>
        </div>

        {/* Error Message Dikhane Ki Jagah */}
        {error && (
          <p className="text-sm text-center text-red-600">{error}</p>
        )}

        {/* Submit Button */}
        <div>
          <button
            type="submit"
            disabled={loading} // Jab loading ho, toh button disable kardo
            className="w-full px-4 py-2 font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Posting...' : 'Post Job'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default JobForm;