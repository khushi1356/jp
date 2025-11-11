// src/components/ClientProfileEditForm.jsx

import React, { useState } from 'react';
import axios from 'axios';

// (1) Isko 3 props milenge:
// 'profile' (purana data), 'onClose' (band karne ke liye), 'onProfileUpdate' (dashboard ko update karne ke liye)
function ClientProfileEditForm({ profile, onClose, onProfileUpdate }) {
  
  // (2) --- FORM DATA STATE ---
  // Hum state ko purane 'profile' data se "pre-fill" (pehle se bhar) kar rahe hain
  const [formData, setFormData] = useState({
    companyName: profile.companyName,
    contactNumber: profile.contactNumber,
    bio: profile.bio,
    companyWebsite: profile.companyWebsite || '', // Agar website nahi thi toh khali string
  });

  // (3) --- IMAGE STATE ---
  const [logoFile, setLogoFile] = useState(null); // Nayi file ke liye
  const [uploading, setUploading] = useState(false); // Loading state

  const { companyName, contactNumber, bio, companyWebsite } = formData;

  // Text data ke liye (Koi Change Nahi)
  const onChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  // Nayi file ko memory mein save karne ke liye
  const onFileChange = (e) => {
    setLogoFile(e.target.files[0]);
  };

  // (4) --- IMAGE UPLOADER FUNCTION ---
  // (Yeh 'ClientProfileForm' jaisa hi hai)
  const uploadImage = async (file) => {
    const token = localStorage.getItem('token');
    const fileData = new FormData();
    fileData.append('image', file);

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
      return res.data.secure_url;
    } catch (error) {
      console.error('Image upload error:', error);
      throw new Error('Image upload failed');
    }
  };

  // (5) --- SUBMIT FUNCTION (UPDATE LOGIC) ---
  const onSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      let logoUrl = profile.companyLogo; // (A) Pehle purana logo URL maan lo

      // (B) Agar user ne NAYI file chuni hai, toh use upload karo
      if (logoFile) {
        logoUrl = await uploadImage(logoFile);
      }

      // (C) Ab saara data (Text + Logo URL) /api/profile par bhejo
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token,
        },
      };

      const body = {
        ...formData,
        companyLogo: logoUrl, // URL (naya ya purana)
      };

      // Backend ka 'createOrUpdateProfile' function iska dhyan rakh lega
      const res = await axios.post(
        'http://localhost:5000/api/profile',
        body,
        config
      );

      setUploading(false);
      alert('Profile Update ho gayi!');
      onProfileUpdate(res.data); // (D) Dashboard ko naya data bhejo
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
          Edit Your Client Profile
        </h2>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="companyName" className="block text-sm font-medium text-gray-700">
              Company Name
            </label>
            <input
              type="text" name="companyName" value={companyName} onChange={onChange} required
              className="w-full px-3 py-2 mt-1 border rounded-md"
            />
          </div>

          <div>
            <label htmlFor="contactNumber" className="block text-sm font-medium text-gray-700">
              Contact Number
            </label>
            <input
              type="text" name="contactNumber" value={contactNumber} onChange={onChange} required
              className="w-full px-3 py-2 mt-1 border rounded-md"
            />
          </div>

          <div>
            <label htmlFor="bio" className="block text-sm font-medium text-gray-700">
              About Your Company (Bio)
            </label>
            <textarea
              name="bio" value={bio} onChange={onChange} required
              rows="3"
              className="w-full px-3 py-2 mt-1 border rounded-md"
            ></textarea>
          </div>
          
          <div>
            <label htmlFor="companyWebsite" className="block text-sm font-medium text-gray-700">
              Company Website (Optional)
            </label>
            <input
              type="text" name="companyWebsite" value={companyWebsite} onChange={onChange}
              className="w-full px-3 py-2 mt-1 border rounded-md"
            />
          </div>

          {/* Logo Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Company Logo
            </label>
            <div className="flex items-center mt-2">
              <img 
                src={profile.companyLogo} // Purana logo dikhao
                alt="Company Logo" 
                className="w-16 h-16 rounded-full object-cover mr-4"
              />
              <input
                type="file" name="logo" accept="image/*" onChange={onFileChange}
                className="w-full px-3 py-2 border rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>
            {logoFile && <p className="text-xs text-green-600 mt-1">{logoFile.name} (naya logo) chuna gaya hai.</p>}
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

export default ClientProfileEditForm;