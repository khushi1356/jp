// models/Job.js

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// 2. "Form" (Schema) banana shuru karte hain
const jobSchema = new Schema(
  {
    // 3. "Client" field (Reference)
    // Yeh "automatic" bhara jaayega
    client: {
      type: Schema.Types.ObjectId,
      ref: 'User', // 'User' model se juda hai
      required: true,
    },

    // 4. "Title" field
    title: {
      type: String,
      required: true,
    },

    // 5. "Description" field
    description: {
      type: String,
      required: true,
    },

    // 6. "Skills" field
    skillsRequired: {
      type: [String], // List (Array) of skills
      required: true,
    },

    // 7. "Job Type" field
    jobType: {
      type: String,
      required: true,
      enum: ['Full-time', 'Part-time', 'Internship'],
    },

    // 8. "Salary" field
    salary: {
      type: String, // String rakha taaki user "Rs. 40,000/month" likh sake
      required: true,
    },

    // 9. "Location" field
    location: {
      type: String,
      required: true,
      enum: ['Remote', 'On-site', 'Hybrid'],
      default: 'Remote',
    },

    // 10. "Experience" field (Optional)
    experienceRequired: {
      type: String, // Jaise "2+ Years" ya "Fresher"
    },
    
    // 11. "Education" field (Optional)
    educationRequired: {
      type: String, // Jaise "B.Tech in CS"
    },

    // 12. "Status" field
    status: {
      type: String,
      required: true,
      enum: ['Open', 'Closed'],
      default: 'Open', // Nayi job hamesha 'Open' rahegi
    },

    // 13. "Contact Email" field (Optional)
    contactEmail: {
      type: String,
    },
  },
  {
    // 14. "Time" field
    timestamps: true, // "Kab bana" aur "kab update hua" ka time
  }
);

// 15. Is "Form" ko "Model" mein badal do
const Job = mongoose.model('Job', jobSchema);

// 16. Is Model ko "Bahar Bhejo" (export)
module.exports = Job;