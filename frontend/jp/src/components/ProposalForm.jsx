// src/components/ProposalForm.jsx

import React, { useState } from 'react';

// Isko 4 props milenge:
// onClose (band karne ke liye), onSubmit (submit karne ke liye), postTitle (sirf dikhane ke liye), loading (check karne ke liye)
function ProposalForm({ onClose, onSubmit, postTitle, loading }) {
  
  // (1) Freelancer jo message likhega, uske liye memory
  const [proposalMessage, setProposalMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (proposalMessage.trim() === '') {
      alert('Please write a proposal message.');
      return;
    }
    // (2) Jab submit ho, toh message ko 'onSubmit' function (jo Page se aa raha hai) ko de do
    onSubmit(proposalMessage);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4">
      <div className="w-full max-w-lg p-6 bg-white rounded-lg shadow-xl">
        
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Submit Proposal</h2>
          <button 
            onClick={onClose} 
            disabled={loading}
            className="text-gray-500 hover:text-gray-800 text-3xl"
          >
            &times;
          </button>
        </div>

        <p className="text-gray-600 mb-2">You are applying for the post:</p>
        <h3 className="text-lg font-semibold text-blue-700 mb-4">{postTitle}</h3>

        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="proposalMessage" className="block text-sm font-medium text-gray-700 mb-2">
              Your Proposal Message
            </label>
            <textarea
              id="proposalMessage"
              name="proposalMessage"
              rows="6"
              value={proposalMessage}
              onChange={(e) => setProposalMessage(e.target.value)}
              required
              disabled={loading}
              className="w-full px-3 py-2 mt-1 border rounded-md"
              placeholder="Explain why you are the best fit for this role..."
            ></textarea>
          </div>

          <div className="flex justify-end space-x-4 mt-6">
            <button
              type="button"
              onClick={onClose} 
              disabled={loading}
              className="px-6 py-2 font-semibold text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 font-semibold text-white bg-green-500 rounded-md hover:bg-green-600 disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProposalForm;