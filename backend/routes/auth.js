// routes/auth.js

const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const authController = require('../controllers/authController');

// --- Raasta 1: Register (Yeh pehle se hai) ---
router.post(
    '/register', 
    [
        // Yeh "Form Checkers" hain
        check('name', 'Name is mandatory').not().isEmpty(),
        check('email', 'Enter valid email address').isEmail(),
        check('password', 'Password must be 6 character long').isLength({ min: 6 }),
        check('role', 'Mandatory').isIn(['Client', 'Freelancer'])
    ],
    authController.registerUser 
);

// --- NAYA RAASTA START (LOGIN KE LIYE) ---

// Raasta 2: POST /api/auth/login
// Description: User ko login karne ke liye
// Access: Public
router.post(
    '/login',
    [
        // Login ke liye "Form Checkers"
        check('email', 'Enter email address').isEmail(),
        check('password', 'Enter password').exists() // Bas check karo ki password khaali na ho
    ],
    authController.loginUser // Login waale "Receptionist" (Controller) ko bulaya
);



module.exports = router;