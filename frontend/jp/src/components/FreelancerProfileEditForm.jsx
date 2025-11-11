// src/components/FreelancerProfileEditForm.jsx

import React, { useState } from 'react';
import axios from 'axios';

// (1) Isko 3 props milenge:
// 'profile' (purana data), 'onClose' (band karne ke liye), 'onProfileUpdate' (dashboard ko update karne ke liye)
function FreelancerProfileEditForm({ profile, onClose, onProfileUpdate }) {
  
  // (2) --- FORM DATA STATE ---
  // State ko purane 'profile' data se "pre-fill" kar rahe hain
  const [formData, setFormData] = useState({
    contactNumber: profile.contactNumber,
    bio: profile.bio,
    // skills array ko wapas 'React, Node, CSS' string mein badal rahe hain
    skills: profile.skills.join(', '), 
    portfolioLink: profile.portfolioLink || '', // Agar link nahi tha toh khali string
  });

  // (3) --- IMAGE STATE ---
  const [profilePictureFile, setProfilePictureFile] = useState(null); // Nayi picture ke liye
  const [resumeFile, setResumeFile] = useState(null); // Naye resume ke liye
  const [uploading, setUploading] = useState(false); // Loading state

  const { contactNumber, bio, skills, portfolioLink } = formData;

  // Text data ke liye (Koi Change Nahi)
  const onChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  // Nayi Picture ko memory mein save karne ke liye
  const onPictureChange = (e) => {
    setProfilePictureFile(e.target.files[0]);
  };

  // Naye Resume ko memory mein save karne ke liye
  const onResumeChange = (e) => {
    setResumeFile(e.target.files[0]);
  };

  // (4) --- FILE UPLOADER FUNCTION ---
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

  // (5) --- SUBMIT FUNCTION (UPDATE LOGIC) ---
  const onSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      // (A) Pehle purane URLs maan lo
      let pictureUrl = profile.profilePicture;
      let resumeUrl = profile.resume || ''; // Agar purana resume nahi tha

      // (B) Agar user ne NAYI picture chuni hai, toh use upload karo
      if (profilePictureFile) {
        pictureUrl = await uploadFile(profilePictureFile);
      }

      // (C) Agar user ne NAYA resume chuna hai, toh use upload karo
      if (resumeFile) {
        resumeUrl = await uploadFile(resumeFile);
      }

      // (D) Ab saara data (Text + URLs) /api/profile par bhejo
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token,
        },
      };

      const body = {
        ...formData, // contactNumber, bio, etc.
        profilePicture: pictureUrl, // URL (naya ya purana)
        resume: resumeUrl, // URL (naya ya purana)
      };
      
      // Backend ka 'createOrUpdateProfile' function iska dhyan rakh lega
      const res = await axios.post(
        'http://localhost:5000/api/profile',
        body,
        config
      );

      setUploading(false);
      alert('Profile Update ho gayi!');
      onProfileUpdate(res.data); // (E) Dashboard ko naya data bhejo
      onClose(); // Form band karo

    } catch (error) {
      setUploading(false);
      console.error('Profile update error:', error.response?.data || error.message);
      alert('Profile update karne mein galti hui.');
    }
  };

  // (6) --- FORM KA DESIGN (JSX) ---
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="w-full max-w-lg p-8 space-y-6 bg-white rounded-lg shadow-xl overflow-y-auto max-h-full">
        {uploading && (
          <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
            <div className="text-xl font-semibold">Updating...</div>
          </div>
        )}

        <h2 className="text-3xl font-bold text-center text-gray-800">
          Edit Your Freelancer Profile
        </h2>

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
              About You (Bio)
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

          {/* Profile Picture */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Profile Picture
            </label>
            <div className="flex items-center mt-2">
              <img 
                src={profile.profilePicture} // Purani picture dikhao
                alt="Profile" 
                className="w-16 h-16 rounded-full object-cover mr-4"
              />
              <input
                type="file" name="profilePicture" accept="image/*" onChange={onPictureChange}
                className="w-full px-3 py-2 border rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>
            {profilePictureFile && <p className="text-xs text-green-600 mt-1">{profilePictureFile.name} (nayi picture) chuni gayi hai.</p>}
          </div>

          {/* Resume (Optional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Resume
            </label>
            <div className="flex items-center mt-2">
              {profile.resume ? (
                 <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline mr-4">
                   View Current Resume
                 </a>
              ) : (
                <span className="text-gray-500 mr-4">No resume uploaded</span>
              )}
              <input
                type="file" name="resume" accept=".pdf,.doc,.docx" onChange={onResumeChange}
                className="w-full px-3 py-2 border rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-50 file:text-gray-700 hover:file:bg-gray-100"
              />
            </div>
            {resumeFile && <p className="text-xs text-green-600 mt-1">{resumeFile.name} (naya resume) chuna gaya hai.</p>}
          </div>

          {/* Buttons */}
          <div className="flex justify-end space-x-4 pt-4">
            <button
              type="button" onClick={onClose} 
              disabled={uploading}
              className="px-6 py-2 font-semibold text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="px-6 py-2 font-semibold text-white bg-green-500 rounded-md hover:bg-green-600 disabled:opacity-50"
            >
              {uploading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default FreelancerProfileEditForm;