// models/Application.js

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const applicationSchema = new Schema(
  {
    // 1. Kaun sa Freelancer apply kar raha hai
    applicant: {
      type: Schema.Types.ObjectId,
      ref: 'User', // 'User' model (Freelancer)
      required: true,
    },

    // 2. Kis Client ko apply kar raha hai
    client: {
      type: Schema.Types.ObjectId,
      ref: 'User', // 'User' model (Client)
      required: true,
    },

    // 3. Kis Post (Job/Project) ke liye apply kar raha hai
    post: {
      type: Schema.Types.ObjectId,
      required: true,
      // Hum 'refPath' ka istemal karenge taaki yeh 'Job' ya 'Project' dono ko refer kar sake
      refPath: 'postType', 
    },

    // 4. Post ka type kya hai (Job hai ya Project?)
    postType: {
      type: String,
      required: true,
      enum: ['Job', 'Project'], // Sirf yeh do values ho sakti hain
    },

    // 5. Freelancer ka "Proposal" (Main message)
    proposalMessage: {
      type: String,
      required: true,
    },

    // 6. Application ka status kya hai
    status: {
      type: String,
      required: true,
      enum: ['Pending', 'Accepted', 'Rejected'], // Shuru mein 'Pending' hoga
      default: 'Pending',
    },
  },
  {
    timestamps: true, // Kab apply kiya tha
  }
);

// Model banayein
const Application = mongoose.model('Application', applicationSchema);

module.exports = Application;