
const express = require('express');
const router = express.Router();
const { check } = require('express-validator');

const authMiddleware = require('../middleware/authMiddleware');

// 2. Apne "Receptionist" (profileController) ko bulate hain
const profileController = require('../controllers/profileController');

// --- YEH HAI HAMARA PEHLA PROFILE "RAASTA" ---

// Raasta: GET /api/profile/me
// Description: Meri (logged-in user) ki profile laakar do
// Access: Private (Sirf logged-in user)
router.get(
  '/me', // Raaste ka naam
  authMiddleware, // <-- Pehle "Security Guard" check karega
  profileController.getMyProfile // <-- Agar Guard "OK" bola, toh "Receptionist" kaam karega
);

router.post(
  '/',
  [
    // (A) "Guard" (Crash yahan ho raha tha, 'auth' ki jagah 'authMiddleware' aayega)
    authMiddleware, 
    
    // (B) "Form Validation" (Yeh controller mein check hoga)
    [
      check('contactNumber', 'Contact number is required').not().isEmpty(),
      check('bio', 'Bio is required').not().isEmpty(),
      
      // Validation ab 'req.user.role' par depend karega (controller ke andar)
      // Isliye hum yahan 'if' condition hata rahe hain, 
      // controller khud check kar lega ki role 'Client' hai ya 'Freelancer'
    ]
  ],
  
  // (C) "Receptionist"
  profileController.createOrUpdateProfile 
);

module.exports = router;