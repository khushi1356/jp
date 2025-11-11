// middleware/authMiddleware.js

// 1. "ID Card Machine" (jwt) ko bulate hain
const jwt = require('jsonwebtoken');
// 2. "User List" (User Model) ko bulate hain
const User = require('../models/User');

// Yeh hamara "Security Guard" hai
const authMiddleware = async (req, res, next) => {
  let token;

  // 1. Guard check karta hai ki kya user "ID Card" (Token) laya hai?
  // Hum 'x-auth-token' naam ke "pocket" (header) mein yeh card expect kar rahe hain
  token = req.header('x-auth-token');

  // 2. Agar "ID Card" (Token) nahi hai:
  if (!token) {
    // Guard usko "Wapas Jao!" (Unauthorized) bol dega
    return res.status(401).json({ msg: 'Koi token nahi hai, permission nahi mili' });
  }

  // 3. Agar "ID Card" (Token) hai:
  try {
    // Guard "ID Card" ko hamari "Secret Stamp" (JWT_SECRET) se check karega
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Agar ID Card asli hai, toh Guard "User List" mein se us user ko dhoondhega
    // (Lekin uska password nahi layega)
    req.user = await User.findById(decoded.user.id).select('-password');

    // 5. Guard "Receptionist" (Controller) ko "OK, Jaane do" (next()) bol dega
    next();

  } catch (error) {
    // 6. Agar "ID Card" (Token) nakli (invalid) hai:
    res.status(401).json({ msg: 'Token sahi nahi hai (invalid)' });
  }
};

module.exports = authMiddleware;