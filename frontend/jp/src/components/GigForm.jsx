// src/components/GigForm.jsx

import React, { useState } from 'react';
import axios from 'axios';

function GigForm({ onClose }) {
  
  // (1) --- FORM DATA STATE ---
  // Isme text data hai
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    price: '',
    deliveryTime: '',
    revisions: 0,
    features: '',
  });
  
  // (2) --- NAYI MEMORY BOX (IMAGE FILES KE LIYE) ---
  const [coverImageFile, setCoverImageFile] = useState(null); // Sirf 1 file
  const [sampleWorkFiles, setSampleWorkFiles] = useState([]); // Multiple files (List)
  const [uploading, setUploading] = useState(false); // Loading state

  const { title, description, category, price, deliveryTime, revisions, features } = formData;

  // Text data ke liye (Koi Change Nahi)
  const onChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  // (3) --- NAYA "FILE CHANGE" FUNCTION ---
  // Cover image ko memory mein save karne ke liye
  const onCoverFileChange = (e) => {
    setCoverImageFile(e.target.files[0]); // Pehli file (index 0)
  };

  // Sample images ko memory mein save karne ke liye
  const onSampleFilesChange = (e) => {
    setSampleWorkFiles(e.target.files); // Saari files (File List)
  };


  // (4) --- ZAROORI FUNCTION: IMAGE UPLOADER ---
  // Yeh function 1 file leta hai aur use /api/upload par bhejta hai
  const uploadImage = async (file) => {
    const token = localStorage.getItem('token');
    const fileData = new FormData();
    fileData.append('image', file); // 'image' naam zaroori hai (backend 'upload.js' ke hisab se)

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
      console.error('Image upload error:', error);
      throw new Error('Image upload failed'); // Error ko aage bhejo
    }
  };


  // (5) --- SUBMIT FUNCTION (PURA UPDATE HO GAYA HAI) ---
  const onSubmit = async (e) => {
    e.preventDefault();

    // Check: Cover image zaroori hai
    if (!coverImageFile) {
      alert('Please upload a cover image.');
      return;
    }

    setUploading(true); // "Loading..." shuru
    
    try {
      // --- STEP A: Upload Cover Image ---
      const coverImageUrl = await uploadImage(coverImageFile);

      // --- STEP B: Upload Sample Work Images (Optional) ---
      let sampleWorkUrls = []; // Khali list
      
      if (sampleWorkFiles.length > 0) {
        // Hum saare sample images ko ek sath upload karenge (Promise.all)
        sampleWorkUrls = await Promise.all(
          // FileList ko Array mein badalna zaroori hai
          Array.from(sampleWorkFiles).map(file => uploadImage(file))
        );
      }

      // --- STEP C: Ab saara data (Text + URLs) /api/gigs par bhejo ---
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token,
        },
      };

      // Features ko Array mein badalna (Pehle se tha)
      const featuresArray = features.split(',').map(feature => feature.trim());

      const body = {
        ...formData, // title, description, price, etc.
        price: Number(price),
        deliveryTime: Number(deliveryTime),
        revisions: Number(revisions),
        features: featuresArray,
        coverImage: coverImageUrl,     // Naya URL
        sampleWorkImages: sampleWorkUrls, // Nayi URL List
      };

      // Backend ko call karo
      await axios.post(
        'http://localhost:5000/api/gigs',
        body,
        config
      );

      setUploading(false); // "Loading..." khatam
      alert('Aapki Gig ban gayi hai!');
      onClose(); // Form ko band karo

    } catch (error) {
      setUploading(false); // Error aane par bhi Loading band karo
      console.error('Gig banane mein error:', error.response?.data || error.message);
      alert('Gig banane mein kuch galti hui. (Ho sakta hai image upload fail hua ho)');
    }
  };

  // (6) --- FORM KA DESIGN (JSX) ---
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="w-full max-w-3xl p-6 md:p-8 space-y-6 bg-white rounded-lg shadow-xl overflow-y-auto max-h-full">
        
        {/* Loading Spinner (Jab upload ho raha hai) */}
        {uploading && (
          <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
            <div className="text-xl font-semibold">Uploading Images... Please wait...</div>
          </div>
        )}

        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold text-gray-800">
            Create Your New Gig
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-3xl">&times;</button>
        </div>
        
        <form onSubmit={onSubmit} className="space-y-4">
          
          {/* Title, Description, Category (Koi Change Nahi) */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700">Gig Title</label>
            <input type="text" name="title" value={title} onChange={onChange} required className="w-full px-3 py-2 mt-1 border rounded-md" />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
            <textarea name="description" value={description} onChange={onChange} required rows="4" className="w-full px-3 py-2 mt-1 border rounded-md"></textarea>
          </div>
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700">Category</label>
            <input type="text" name="category" value={category} onChange={onChange} required className="w-full px-3 py-2 mt-1 border rounded-md" />
          </div>

          {/* Price, Delivery, Revisions (Koi Change Nahi) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="price" className="block text-sm font-medium text-gray-700">Price (in Rs.)</label>
              <input type="number" name="price" value={price} onChange={onChange} required className="w-full px-3 py-2 mt-1 border rounded-md" />
            </div>
            <div>
              <label htmlFor="deliveryTime" className="block text-sm font-medium text-gray-700">Delivery Time (days)</label>
              <input type="number" name="deliveryTime" value={deliveryTime} onChange={onChange} required className="w-full px-3 py-2 mt-1 border rounded-md" />
            </div>
            <div>
              <label htmlFor="revisions" className="block text-sm font-medium text-gray-700">Revisions</label>
              <input type="number" name="revisions" value={revisions} onChange={onChange} className="w-full px-3 py-2 mt-1 border rounded-md" />
            </div>
          </div>
          
          {/* Features (Koi Change Nahi) */}
          <div>
            <label htmlFor="features" className="block text-sm font-medium text-gray-700">Features (Services)</label>
            <input type="text" name="features" value={features} onChange={onChange} className="w-full px-3 py-2 mt-1 border rounded-md" placeholder="e.g., Source File, 3D Mockup" />
            <p className="text-xs text-gray-500 mt-1">Har feature ke baad comma (,) lagayein.</p>
          </div>
          
          {/* --- NAYE IMAGE FIELDS START --- */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Cover Image (Required) */}
            <div>
              <label htmlFor="coverImage" className="block text-sm font-medium text-gray-700">
                Cover Image (Required)
              </label>
              <input
                type="file"
                name="coverImage"
                accept="image/*" // Sirf images allow karein
                onChange={onCoverFileChange}
                required // HTML validation
                className="w-full px-3 py-2 mt-1 border rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              {/* Preview */}
              {coverImageFile && <p className="text-xs text-green-600 mt-1">{coverImageFile.name} selected.</p>}
            </div>

            {/* Sample Work (Optional) */}
            <div>
              <label htmlFor="sampleWork" className="block text-sm font-medium text-gray-700">
                Sample Work Images (Optional)
              </label>
              <input
                type="file"
                name="sampleWork"
                accept="image/*"
                multiple // Multiple files allow karein
                onChange={onSampleFilesChange}
                className="w-full px-3 py-2 mt-1 border rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gray-50 file:text-gray-700 hover:file:bg-gray-100"
              />
              {/* Preview */}
              {sampleWorkFiles.length > 0 && <p className="text-xs text-green-600 mt-1">{sampleWorkFiles.length} sample images selected.</p>}
            </div>
          </div>
          {/* --- NAYE IMAGE FIELDS END --- */}

          {/* Buttons (Koi Change Nahi) */}
          <div className="flex justify-end space-x-4 pt-4">
            <button
              type="button" onClick={onClose} 
              disabled={uploading} // Jab upload ho raha ho, tab disable kar do
              className="px-6 py-2 font-semibold text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading} // Jab upload ho raha ho, tab disable kar do
              className="px-6 py-2 font-semibold text-white bg-green-500 rounded-md hover:bg-green-600 disabled:opacity-50 disabled:bg-green-300"
            >
              {uploading ? 'Uploading...' : 'Create Gig'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default GigForm;