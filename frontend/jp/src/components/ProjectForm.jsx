// src/components/ProjectForm.jsx

import React, { useState } from 'react';
import axios from 'axios';

// Yeh function humein Dashboard se milega, taaki form submit hone ke baad
// Dashboard ko "close form" karne ke liye bata sake.
function ProjectForm({ onPostSuccess }) {
  
  // 1. "Memory Box" (State) banana
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillsRequired, setSkillsRequired] = useState('');
  const [budgetType, setBudgetType] = useState('Fixed Price'); // Default
  const [budget, setBudget] = useState('');
  const [deadline, setDeadline] = useState('');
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
        'http://localhost:5000/api/posts/project', // "Project" waale receptionist ke paas
        {
          title,
          description,
          skillsRequired, // "React,Node" string
          budgetType,
          budget,
          deadline: deadline || undefined, // Agar deadline khaali hai toh 'undefined' bhejo
          contactEmail: contactEmail || undefined,
        },
        {
          headers: { 'x-auth-token': token }, // "Guard" ko ID Card dikhaya
        }
      );

      // 5. Agar project post ho gaya
      setLoading(false);
      alert('Project successfully post ho gaya!');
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
        Naya Project Post Karo
      </h2>

      <form className="space-y-4" onSubmit={handleSubmit}>
        
        {/* Title Field */}
        <div>
          <label className="text-sm font-medium text-gray-700">Project Title*</label>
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
          <label className="text-sm font-medium text-gray-700">Project Description*</label>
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
            placeholder="Jaise: React, Node.js"
            value={skillsRequired}
            onChange={(e) => setSkillsRequired(e.target.value)}
          />
          <p className="text-xs text-gray-500 mt-1">Skills ke beech (,) comma lagayein.</p>
        </div>

        {/* Budget Type & Budget */}
        <div className="flex space-x-4">
          <div className="flex-1">
            <label className="text-sm font-medium text-gray-700">Budget Type*</label>
            <select
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
              value={budgetType}
              onChange={(e) => setBudgetType(e.target.value)}
            >
              <option value="Fixed Price">Fixed Price</option>
              <option value="Hourly Rate">Hourly Rate</option>
            </select>
          </div>
          <div className="flex-1">
            <label className="text-sm font-medium text-gray-700">Budget (Rs.)*</label>
            <input
              type="number"
              required
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
              placeholder={budgetType === 'Fixed Price' ? 'Jaise: 20000' : 'Jaise: 800 (per hour)'}
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
            />
          </div>
        </div>

        {/* Deadline & Contact Email (Optional) */}
        <div className="flex space-x-4">
          <div className="flex-1">
            <label className="text-sm font-medium text-gray-700">Deadline (Optional)</label>
            <input
              type="date"
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>
          <div className="flex-1">
            <label className="text-sm font-medium text-gray-700">Contact Email (Optional)</label>
            <input
              type="email"
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
              placeholder="hr@company.com"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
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
            {loading ? 'Posting...' : 'Post Project'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ProjectForm;