// controllers/authController.js

const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

// === FUNCTION 1: Naya User Register Karna (Yeh pehle se hai) ===
exports.registerUser = async (req, res) => {
    
    // 1. Pehle "Form Checker" ka result dekho
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    // 2. User ne jo form bhara hai, uss se data nikalo
    const { name, email, password, role } = req.body;

    try {
        // 3. Check karo ki is email se koi pehle se registered toh nahi hai
        let user = await User.findOne({ email: email });

        if (user) {
            return res.status(400).json({ msg: 'User is already exist with this email address' });
        }

        // 4. Agar naya user hai, toh naya user banao
        user = new User({
            name,
            email,
            password, 
            role
        });

        // 5. User ko database mein save karo (Password automatic hash ho jayega)
        await user.save();

        // 6. User ke liye ek "ID Card" (Token) banao
        const payload = {
            user: {
                id: user.id 
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: 360000 },
            (err, token) => {
                if (err) throw err;
                // 7. ID Card (Token) user ko wapas bhej do
                res.json({ token });
            }
        );

    } catch (error) {
        console.error(error.message);
        res.status(500).send('Problem in server');
    }
};


// --- NAYA CODE START (LOGIN KE LIYE) ---

// === FUNCTION 2: User ko Login Karna ===
exports.loginUser = async (req, res) => {
    
    // 1. Pehle "Form Checker" ka result dekho
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    // 2. User ne jo form bhara hai, uss se data nikalo (Sirf email aur password)
    const { email, password } = req.body;

    try {
        // 3. Check karo ki is email ka user hamare database (storeroom) mein hai ya nahi
        let user = await User.findOne({ email: email });

        if (!user) {
            // Agar user nahi mila, toh yeh error bhejo
            return res.status(400).json({ msg: 'Invalid Email or password' });
        }

        // 4. Agar user mil gaya, toh password check karo
        // Hum user ke diye 'password' ko database ke 'user.password' (jo secret code hai) se compare karenge
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            // Agar password match nahi hua, toh yeh error bhejo
            return res.status(400).json({ msg: 'Invalid Email or password' });
        }

        // 5. Agar password match ho gaya, toh "ID Card" (Token) banao (Register jaisa hi)
        const payload = {
            user: {
                id: user.id
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: 360000 },
            (err, token) => {
                if (err) throw err;
                // 6. ID Card (Token) user ko wapas bhej do
                res.json({ token,
                    user: { 
                       role: user.role, // Ab hum 'role' bhi bhej rahe hain
                       id: user.id 
    }
                 });
            }
        );

    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server Problem');
    }
};
// --- NAYA CODE END ---