// models/Project.js

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// 2. "Form" (Schema) banana shuru karte hain
const projectSchema = new Schema(
  {
    // 3. "Client" field (Reference)
    // Yeh "automatic" bhara jaayega, user se nahi poochenge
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

    // 7. "Budget Type" field
    budgetType: {
      type: String,
      required: true,
      enum: ['Fixed Price', 'Hourly Rate'], // User bas in dono mein se hi choose kar sakta hai
    },

    // 8. "Budget" field
    budget: {
      type: Number,
      required: true,
    },

    // 9. "Deadline" field (Optional)
    deadline: {
      type: Date,
    },

    // 10. "Status" field
    status: {
      type: String,
      required: true,
      enum: ['Open', 'Closed'],
      default: 'Open', // Jab bhi nayi job post hogi, woh 'Open' rahegi
    },

    // 11. "Contact Email" field (Optional)
    contactEmail: {
      type: String,
    },
  },
  {
    // 12. "Time" field
    timestamps: true, // "Kab bana" aur "kab update hua" ka time
  }
);

// 13. Is "Form" ko "Model" mein badal do
const Project = mongoose.model('Project', projectSchema);

// 14. Is Model ko "Bahar Bhejo" (export)
module.exports = Project;