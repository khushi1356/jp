// config/cloudinary.js

const cloudinary = require('cloudinary').v2;
const dotenv = require('dotenv');

// .env file ki keys ko load karo
dotenv.config();

// Cloudinary ko "connect" karo
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true, // https (secure) URLs hi istemal karein
});

// Is connection ko export karo
module.exports = cloudinary;