// routes/post.js

const express = require('express');
const router = express.Router();
// 1. "Security Guard" (authMiddleware) ko bulate hain
const authMiddleware = require('../middleware/authMiddleware');
// 2. "Form Checkers" (check) ko bulate hain
const { check } = require('express-validator');
// 3. Naye "Receptionist" (postController) ko bulate hain
const postController = require('../controllers/postController');


// --- RAASTA 1: Naya "Project" (Short-term) Post Karna ---
// Raasta: POST /api/posts/project
// Access: Private (Sirf Client)
router.post(
  '/project',
  [
    authMiddleware, // <-- Pehle "Guard" ID Card check karega
    // "Form Checkers" (Inko hum "Receptionist" se pehle chala rahe hain)
    check('title', 'Title zaroori hai').not().isEmpty(),
    check('description', 'Description zaroori hai').not().isEmpty(),
    check('skillsRequired', 'Skills zaroori hain').not().isEmpty(),
    check('budgetType', 'Budget Type (Fixed/Hourly) zaroori hai').isIn(['Fixed Price', 'Hourly Rate']),
    check('budget', 'Budget zaroori hai').isNumeric(),
  ],
  postController.createProject // <-- Phir "Receptionist" (Controller) kaam karega
);


// --- RAASTA 2: Nayi "Job" (Long-term) Post Karna ---
// Raasta: POST /api/posts/job
// Access: Private (Sirf Client)
router.post(
  '/job',
  [
    authMiddleware, // <-- "Guard"
    // "Form Checkers"
    check('title', 'Title zaroori hai').not().isEmpty(),
    check('description', 'Description zaroori hai').not().isEmpty(),
    check('skillsRequired', 'Skills zaroori hain').not().isEmpty(),
    check('jobType', 'Job Type zaroori hai').isIn(['Full-time', 'Part-time', 'Internship']),
    check('salary', 'Salary zaroori hai').not().isEmpty(),
    check('location', 'Location zaroori hai').not().isEmpty(),
  ],
  postController.createJob // <-- "Receptionist"
);

router.get(
  '/project',
  postController.getAllProjects
);

// --- YEH NAYI LINE ADD KAREIN ---
// Raasta: GET /api/posts/project/123xyz (koi bhi ID)
router.get(
  '/project/:id', // :id ka matlab hai "dynamic"
  postController.getProjectById
);


// === RAASTA 4: Saari "Jobs" Laana ===
// Raasta: GET /api/posts/job
// Access: Public
router.get(
  '/job',
  postController.getAllJobs
);

// --- NAYE RAASTE END ---
router.get(
  '/job',
  postController.getAllJobs
);

// --- YEH NAYI LINE ADD KAREIN ---
// Raasta: GET /api/posts/job/123xyz (koi bhi ID)
// Description: Ek specific job ki detail laana
router.get(
  '/job/:id', // :id ka matlab hai "dynamic" (badalne wala)
  postController.getJobById
);
// --- NAYA RAASTA END ---


module.exports = router;