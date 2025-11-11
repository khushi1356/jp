// routes/upload.js

const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware'); // (1) Token check karne ke liye
const upload = require('../middleware/multer'); // (2) File "pakadne" ke liye
const cloudinary = require('../config/cloudinary'); // (3) Cloudinary connection ke liye

// @route   POST api/upload
// @desc    Upload an image
// @access  Private (Sirf logged-in user hi upload kar sakta hai)
router.post(
  '/',
  [auth, upload.single('image')], // (4) Pehle token check karo, phir 'image' naam ki file dhoondo
  (req, res) => {
    
    // (5) Agar file nahi mili (ya naam 'image' nahi tha)
    if (!req.file) {
      return res.status(400).json({ msg: 'No file uploaded. Make sure the key is "image".' });
    }

    // (6) File ko memory (req.file.buffer) se Cloudinary par bhejo
    // Hum 'upload_stream' ka istemal kar rahe hain
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'job-portal-gigs', // (Optional) Cloudinary mein is naam ka folder ban jayega
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary Error:', error);
          return res.status(500).json({ msg: 'Image upload failed.' });
        }
        
        // (7) Sabse Zaroori: Cloudinary ka URL (result.secure_url) wapas React ko bhejo
        res.json({ secure_url: result.secure_url });
      }
    );

    // (8) Stream ko "dhakka" (push) do file ke buffer ke sath
    stream.end(req.file.buffer);
  }
);

module.exports = router;