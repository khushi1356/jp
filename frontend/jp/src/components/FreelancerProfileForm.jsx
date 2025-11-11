// src/components/FreelancerProfileForm.jsx

import React, { useState } from 'react';
import axios from 'axios';

// (1) "onProfileCreate" ko prop ke zariye le rahe hain
function FreelancerProfileForm({ onProfileCreate }) {
  
  // (2) --- FORM DATA STATE ---
  // Isme text data hai
  const [formData, setFormData] = useState({
    contactNumber: '',
    bio: '',
    skills: '', // Hum skills ko comma-separated string ke roop mein lenge
    portfolioLink: '',
  });

  // (3) --- NAYI MEMORY BOX (FILES KE LIYE) ---
  const [profilePictureFile, setProfilePictureFile] = useState(null); // Sirf 1 file (Required)
  const [resumeFile, setResumeFile] = useState(null); // Sirf 1 file (Optional)
  const [uploading, setUploading] = useState(false); // Loading state

  const { contactNumber, bio, skills, portfolioLink } = formData;

  // Text data ke liye (Koi Change Nahi)
  const onChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  // (4) --- NAYE "FILE CHANGE" FUNCTIONS ---
  const onPictureChange = (e) => {
    setProfilePictureFile(e.target.files[0]);
  };

  const onResumeChange = (e) => {
    setResumeFile(e.target.files[0]);
  };

  // (5) --- ZAROORI FUNCTION: FILE UPLOADER ---
  // (Yeh 'ClientProfileForm' jaisa hi hai)
  const uploadFile = async (file) => {
    const token = localStorage.getItem('token');
    const fileData = new FormData();
    fileData.append('image', file); // Backend 'upload.js' 'image' naam expect karta hai

    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
        'x-auth-token': token,
      },
    };
    try {
      // '/api/upload' route file type check nahi karta, 
      // woh bas Cloudinary ko bhej deta hai
      const res = await axios.post(
        'http://localhost:5000/api/upload',
        fileData,
        config
      );
      return res.data.secure_url; // Humein sirf URL chahiye
    } catch (error) {
      console.error('File upload error:', error);
      throw new Error('File upload failed');
    }
  };

  // (6) --- SUBMIT FUNCTION (PURA UPDATE HO GAYA HAI) ---
  const onSubmit = async (e) => {
    e.preventDefault();

    // Check: Profile picture zaroori hai
    if (!profilePictureFile) {
      alert('Please upload a profile picture.');
      return;
    }

    setUploading(true); // "Loading..." shuru

    try {
      // --- STEP A: Upload Profile Picture ---
      const pictureUrl = await uploadFile(profilePictureFile);

      // --- STEP B: Upload Resume (Agar hai toh) ---
      let resumeUrl = ''; // Khali string
      if (resumeFile) {
        resumeUrl = await uploadFile(resumeFile);
      }

      // --- STEP C: Ab saara data (Text + URLs) /api/profile par bhejo ---
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token,
        },
      };

      // Bhejne wala data
      const body = {
        ...formData, // contactNumber, bio, skills, portfolioLink
        profilePicture: pictureUrl, // Naya Picture URL
        resume: resumeUrl, // Naya Resume URL (ya khali string)
      };

      // Backend ko call karo (Profile banane ke liye)
      const res = await axios.post(
        'http://localhost:5000/api/profile',
        body,
        config
      );

      setUploading(false); // "Loading..." khatam
      alert('Aapki Profile ban gayi hai!');
      onProfileCreate(res.data); // Dashboard ko nayi profile do

    } catch (error) {
      setUploading(false); // Error aane par bhi Loading band karo
      console.error('Profile banane mein error:', error.response?.data || error.message);
      alert('Profile banane mein kuch galti hui.');
    }
  };

  // (7) --- FORM KA DESIGN (JSX) ---
  return (
    <div className="w-full max-w-lg p-8 space-y-6 bg-white rounded-lg shadow-md">
      {uploading && (
        <div className="fixed inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
          <div className="text-xl font-semibold">Uploading Files... Please wait...</div>
        </div>
      )}

      <h2 className="text-3xl font-bold text-center text-gray-800">
        Create Your Freelancer Profile
      </h2>
      <p className="text-center text-gray-600">
        Profile banayein taaki Clients aapko dhoondh sakein.
      </p>

      <form onSubmit={onSubmit} className="space-y-4">
        {/* Contact Number */}
        <div>
          <label htmlFor="contactNumber" className="block text-sm font-medium text-gray-700">
            Contact Number
          </label>
          <input
            type="text" name="contactNumber" value={contactNumber} onChange={onChange} required
            className="w-full px-3 py-2 mt-1 border rounded-md"
          />
        </div>

        {/* Bio */}
        <div>
          <label htmlFor="bio" className="block text-sm font-medium text-gray-700">
            Tell us about yourself (Bio)
          </label>
          <textarea
            name="bio" value={bio} onChange={onChange} required
            rows="3"
            className="w-full px-3 py-2 mt-1 border rounded-md"
          ></textarea>
        </div>
        
        {/* Skills */}
        <div>
          <label htmlFor="skills" className="block text-sm font-medium text-gray-700">
            Skills
          </label>
          <input
            type="text" name="skills" value={skills} onChange={onChange} required
            className="w-full px-3 py-2 mt-1 border rounded-md"
            placeholder="e.g., React, Node.js, Logo Design"
          />
          <p className="text-xs text-gray-500 mt-1">Har skill ke baad comma (,) lagayein.</p>
        </div>

        {/* Portfolio Link (Optional) */}
        <div>
          <label htmlFor="portfolioLink" className="block text-sm font-medium text-gray-700">
            Portfolio Website (Optional)
          </label>
          <input
            type="text" name="portfolioLink" value={portfolioLink} onChange={onChange}
            className="w-full px-3 py-2 mt-1 border rounded-md"
          />
        </div>

        {/* --- NAYE FIELDS START --- */}
        {/* Profile Picture (Required) */}
        <div>
          <label htmlFor="profilePicture" className="block text-sm font-medium text-gray-700">
            Profile Picture (Required)
          </label>
          <input
            type="file" name="profilePicture" accept="image/*" onChange={onPictureChange} required
            className="w-full px-3 py-2 mt-1 border rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          {profilePictureFile && <p className="text-xs text-green-600 mt-1">{profilePictureFile.name} selected.</p>}
        </div>

        {/* Resume (Optional) */}
        <div>
          <label htmlFor="resume" className="block text-sm font-medium text-gray-700">
            Upload Resume (Optional, PDF recommended)
          </label>
          <input
            type="file" name="resume" accept=".pdf,.doc,.docx" onChange={onResumeChange}
            className="w-full px-3 py-2 mt-1 border rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-50 file:text-gray-700 hover:file:bg-gray-100"
          />
          {resumeFile && <p className="text-xs text-green-600 mt-1">{resumeFile.name} selected.</p>}
        </div>
        {/* --- NAYE FIELDS END --- */}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={uploading} // Disable when uploading
          className="w-full px-4 py-2 font-semibold text-white bg-green-500 rounded-md hover:bg-green-600 disabled:opacity-50"
        >
          {uploading ? 'Uploading...' : 'Create Profile'}
        </button>
      </form>
    </div>
  );
}

export default FreelancerProfileForm;