// routes/gigs.js

const express = require('express');
const router = express.Router();
// Dhyan dein: Path check kar lein, aapki file 'auth.js' hai ya 'authMiddleware.js'
const auth = require('../middleware/authMiddleware'); 
const { check, validationResult } = require('express-validator');

// Gig Model ko import karein
const Gig = require('../models/Gig');
// User Model ko import karein (optional, par achha hai)
const User = require('../models/User');

// @route   POST api/gigs
// @desc    Create a new gig
// @access  Private (Sirf logged-in user hi bana sakta hai)
router.post(
  '/', // '/' ka matlab hai 'api/gigs'
  [
    auth, // 1. Sabse pehle token check karo
    [
      // 2. Phir data check karo (Validation)
      check('title', 'Title is required').not().isEmpty(),
      check('description', 'Description is required').not().isEmpty(),
      check('category', 'Category is required').not().isEmpty(),
      check('price', 'Price is required').isNumeric(),
      check('deliveryTime', 'Delivery time is required').isNumeric(),
      // --- NAYA VALIDATION ---
      check('coverImage', 'Cover image URL is required').not().isEmpty(),
    ],
  ],
  async (req, res) => {
    // 3. Validation ka result dekho
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      // Agar errors hain, toh 400 status ke sath bhej do
      return res.status(400).json({ errors: errors.array() });
    }

    // 4. Data ko req.body se nikalo (UPDATE KIYA HUA)
    const {
      title,
      description,
      category,
      price,
      deliveryTime,
      revisions,
      features,
      coverImage, // <-- NAYA FIELD
      sampleWorkImages, // <-- NAYA FIELD
    } = req.body;

    try {
      // 5. Naya Gig object banao (UPDATE KIYA HUA)
      const newGig = new Gig({
        freelancer: req.user.id, // Yeh 'auth' middleware se milega
        title,
        description,
        category,
        price,
        deliveryTime,
        revisions,
        features,
        coverImage, // <-- NAYA DATA
        sampleWorkImages, // <-- NAYA DATA
      });

      // 6. Gig ko database (storeroom) mein save karo
      const gig = await newGig.save();

      // 7. Success! Naya gig wapas bhej do
      res.json(gig);

    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  }
);

// @route   GET api/gigs
// @desc    Get all gigs (Public)
// @access  Public
router.get('/', async (req, res) => {
  try {
    // 1. Database mein jao aur saare Gigs dhoondo
    // 2. .populate() -> 'freelancer' field (jo sirf ID thi) mein jao,
    //    aur 'User' model se 'name' nikal kar lao
    const gigs = await Gig.find().populate('freelancer', 'name');

    // Saare gigs list mein bhej do
    res.json(gigs);

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router; // Is router ko export karo