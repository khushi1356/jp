// controllers/profileController.js

const FreelancerProfile = require('../models/FreelancerProfile');
const ClientProfile = require('../models/ClientProfile');
const { validationResult } = require('express-validator');

// === FUNCTION 1: Meri Profile Laakar Do (Koi Change Nahi) ===
exports.getMyProfile = async (req, res) => {
  // ... (aapka 'getMyProfile' code yahan hai, koi change nahi) ...
  try {
    const userRole = req.user.role;
    let profile;

    if (userRole === 'Freelancer') {
      profile = await FreelancerProfile.findOne({ user: req.user.id })
                      .populate('user', ['name']);
    } else if (userRole === 'Client') {
      profile = await ClientProfile.findOne({ user: req.user.id })
                    .populate('user', ['name']);
    } else {
      return res.status(400).json({ msg: 'User role ajeeb hai' });
    }

    if (!profile) {
      return res.status(404).json({ msg: 'Is user ki profile abhi nahi bani hai' });
    }
    res.json(profile);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};


// === FUNCTION 2: Profile Banana ya Update Karna (YAHAN UPDATE HAI) ===
exports.createOrUpdateProfile = async (req, res) => {
  // 1. Form Checker ka result dekho
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  // 2. User ka 'role' aur 'id' (jo "Guard" ne di) nikalo
  const { role, id } = req.user; 

  try {
    let profile;
    
    // 3. Agar User "Freelancer" hai (YAHAN UPDATE HAI)
    if (role === 'Freelancer') {
      // 3a. Form (req.body) se data nikalo
      const { 
        contactNumber, 
        bio, 
        skills, 
        portfolioLink, 
        profilePicture, // <-- (STEP 1: YAHAN ADD KIYA)
        resume            // <-- (STEP 1: YAHAN ADD KIYA)
      } = req.body;

      // 3b. Profile "Form" (object) taiyaar karo
      const profileFields = {};
      profileFields.user = id; // User ki ID link karo
      if (contactNumber) profileFields.contactNumber = contactNumber;
      if (bio) profileFields.bio = bio;
      if (portfolioLink) profileFields.portfolioLink = portfolioLink;
      if (profilePicture) profileFields.profilePicture = profilePicture; // <-- (STEP 2: YAHAN ADD KIYA)
      if (resume) profileFields.resume = resume; // <-- (STEP 2: YAHAN ADD KIYA)
      
      // Skills ko array banayenge
      if (skills) {
        profileFields.skills = skills.split(',').map(skill => skill.trim());
      }

      // 3c. Database mein dhoondo aur update/create karo
      profile = await FreelancerProfile.findOneAndUpdate(
        { user: id }, // Is user ko dhoondo
        { $set: profileFields }, // Is naye data se badal do
        { new: true, upsert: true } // Agar na mile, toh naya bana do
      );
    
    // 4. Agar User "Client" hai (Yeh pehle jaisa hi hai, Koi Change Nahi)
    } else if (role === 'Client') {
      const { 
        contactNumber, 
        bio, 
        companyName, 
        companyWebsite, 
        companyLogo 
      } = req.body;

      const profileFields = {};
      profileFields.user = id;
      if (contactNumber) profileFields.contactNumber = contactNumber;
      if (bio) profileFields.bio = bio;
      if (companyName) profileFields.companyName = companyName;
      if (companyWebsite) profileFields.companyWebsite = companyWebsite;
      if (companyLogo) profileFields.companyLogo = companyLogo;

      profile = await ClientProfile.findOneAndUpdate(
        { user: id },
        { $set: profileFields },
        { new: true, upsert: true }
      );
    }

    // 5. Nayi bani hui profile user ko wapas bhej do
    res.json(profile);

  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};