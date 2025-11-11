// models/ClientProfile.js

// 1. "Storeroom Manager" (mongoose) ko bulate hain
const mongoose = require('mongoose');

// 2. "Form" (Schema) banana shuru karte hain
const clientProfileSchema = new mongoose.Schema(
  {
    // 3. "Link" field (Yeh kis 'User' ki hai)
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // 'User' model se juda hai
      required: true,
      unique: true, // Ek user ki ek hi client profile ho sakti hai
    },

    // 4. "Contact Number" field
    contactNumber: {
      type: String,
      required: true,
    },

    // 5. "Bio" field (Client ke baare mein)
    bio: {
      type: String,
      required: true,
    },

    // 6. "Company Name" field
    companyName: {
      type: String,
      required: true, // Client ke liye company name zaroori hai
    },

    // 7. "Company Website" field (Optional)
    companyWebsite: {
      type: String,
    },
    
    // --- NAYA FIELD START ---
    // 8. "Company Logo" field
    companyLogo: {
      type: String, // Hum yahan Cloudinary ka URL save karenge
      required: true, // Logo zaroori hai taaki posts professional dikhein
    },
    // --- NAYA FIELD END ---
  },
  {
    // 9. "Time" field
    timestamps: true,
  }
);

// 10. Is "Form" (Schema) ko ek "Model" (file) mein badal do
const ClientProfile = mongoose.model('ClientProfile', clientProfileSchema);

// 11. Is Model ko "Bahar Bhejo" (export)
module.exports = ClientProfile;