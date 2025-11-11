// models/FreelancerProfile.js

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const freelancerProfileSchema = new Schema(
  {
    // 3. "Link" field (Yeh kis 'User' ki hai)
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User', // 'User' model se juda hai
      required: true,
      unique: true, // Ek user ki ek hi profile
    },

    // 4. "Contact Number" field
    contactNumber: {
      type: String,
      required: true,
    },

    // 5. "Bio" field (Freelancer ke baare mein)
    bio: {
      type: String,
      required: true,
    },

    // 6. "Skills" field
    skills: {
      type: [String], // ["React", "Node", "MongoDB"]
      required: true,
    },

    // 7. "Portfolio Website" field (Optional)
    portfolioLink: {
      type: String,
    },

    // --- NAYE FIELDS START ---

    // 8. "Profile Picture" field
    profilePicture: {
      type: String, // Hum yahan Cloudinary ka URL save karenge
      required: true,
    },

    // 9. "Resume" field (Optional)
    resume: {
      type: String, // Cloudinary ka URL
      // 'required: true' nahi hai, matlab yeh optional hai
    },
    
    // --- NAYE FIELDS END ---
  },
  {
    // 10. "Time" field
    timestamps: true,
  }
);

const FreelancerProfile = mongoose.model(
  'FreelancerProfile',
  freelancerProfileSchema
);

module.exports = FreelancerProfile;