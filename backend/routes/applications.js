// routes/applications.js

const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');

// 1. "Security Guard" (authMiddleware)
const authMiddleware = require('../middleware/authMiddleware');

// 2. Humare Models
const Application = require('../models/Application');
const Project = require('../models/Project');
const Job = require('../models/Job');
// --- (NAYA IMPORT) ---
const FreelancerProfile = require('../models/FreelancerProfile'); // Profile picture ke liye
const ClientProfile = require('../models/ClientProfile'); // (Client logo ke liye iski zaroorat padegi)
// @route   POST /api/applications
// @desc    Apply for a job or project
// @access  Private (Sirf Freelancer hi apply kar sakta hai)
router.post(
  '/',
  [
    authMiddleware, // (A) Pehle token check karo
    [
      // (B) Form data check karo
      check('postId', 'Post ID is required').not().isEmpty(),
      check('postType', 'Post Type (Job/Project) is required').isIn([
        'Job',
        'Project',
      ]),
      check('proposalMessage', 'Proposal message is required').not().isEmpty(),
    ],
  ],
  async (req, res) => {
    // ... (Aapka 'POST' logic yahan hai - Isme koi change nahi) ...
    // ... (Yeh check karta hai ki user freelancer hai, pehle apply nahi kiya, etc.) ...
    
    // 2. Logged-in user (Freelancer) ki ID nikalo
    const applicantId = req.user.id;
    // 3. Form se data nikalo
    const { postId, postType, proposalMessage } = req.body;

    try {
      // 4. Check karo ki user 'Freelancer' hai ya nahi
      if (req.user.role !== 'Freelancer') {
        return res.status(403).json({ msg: 'Only freelancers can apply.' });
      }
      // 5. Client ki ID dhoondho
      let post;
      if (postType === 'Job') {
        post = await Job.findById(postId);
      } else {
        post = await Project.findById(postId);
      }
      if (!post) {
        return res.status(404).json({ msg: 'Post not found' });
      }
      const clientId = post.client;
      // 6. Check karo kahin Freelancer ne pehle hi apply toh nahi kar diya
      const existingApplication = await Application.findOne({
        applicant: applicantId,
        post: postId,
      });
      if (existingApplication) {
        return res.status(400).json({ msg: 'You have already applied for this post.' });
      }
      // 7. Check karo kahin Freelancer khud ki post par toh apply nahi kar raha
      if (clientId.toString() === applicantId) {
          return res.status(400).json({ msg: 'You cannot apply to your own post.' });
      }
      // 8. Sab theek hai! Nayi Application banakar save karo
      const newApplication = new Application({
        applicant: applicantId,
        client: clientId,
        post: postId,
        postType: postType,
        proposalMessage: proposalMessage,
        status: 'Pending', // Default status
      });
      await newApplication.save();
      // 9. Success!
      res.json(newApplication);

    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  }
);


// --- (YAHAN NAYA CODE ADD KAREIN) ---

// @route   GET /api/applications/received
// @desc    Get all applications RECEIVED by a Client
// @access  Private (Sirf Client)
router.get('/received', authMiddleware, async (req, res) => {
  try {
    // 1. Check karo ki user 'Client' hai
    if (req.user.role !== 'Client') {
      return res.status(403).json({ msg: 'Only clients can view received applications.' });
    }
    
    // 2. Woh saari applications dhoondo jahan 'client' ki ID, logged-in user ki ID hai
    const applications = await Application.find({ client: req.user.id })
      .populate('applicant', 'name') // Applicant (User model) se 'name' laao
      .populate('post') // Post (Job/Project model) se saari details laao
      .sort({ createdAt: -1 }) // Sabse nayi application pehle
      .lean(); // .lean() data ko fast aur "plain" banata hai

    // 3. Ab, har applicant ki Profile Picture dhoondhni hai
    // Sabhi applicant IDs ki ek list banao
    const applicantIds = applications.map(app => app.applicant._id);

    // 4. 'FreelancerProfile' model se un sabhi ki profiles dhoondo
    const profiles = await FreelancerProfile.find({ user: { $in: applicantIds } })
      .select('user profilePicture'); // Sirf 'user' (ID) aur 'profilePicture' chahiye

    // 5. Ek "Lookup Map" banao (ID -> profilePicture)
    const profileMap = new Map(
      profiles.map(profile => [profile.user.toString(), profile.profilePicture])
    );

    // 6. Ab har application mein applicant ka 'profilePicture' "jod" (add) do
    const detailedApplications = applications.map(app => ({
      ...app,
      applicant: {
        ...app.applicant,
        profilePicture: profileMap.get(app.applicant._id.toString()) || null
      },
      // post object mein 'title' pehle se hi hai (populate('post') ki wajah se)
      post: {
        _id: app.post._id,
        title: app.post.title 
      }
    }));

    res.json(detailedApplications);

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});
// --- (NAYA CODE YAHAN KHATAM HUA) ---
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    // 1. URL se Application ki ID nikalo
    const applicationId = req.params.id;

    // 2. Application ko dhoondo
    const application = await Application.findById(applicationId)
      .populate('post', 'title'); // Post ka title laao

    if (!application) {
      return res.status(404).json({ msg: 'Application not found' });
    }

    // 3. Security Check: Kya yeh application isi Client ki hai?
    // (req.user.id Client hai jo logged-in hai)
    if (application.client.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    // 4. Ab Freelancer ki poori profile dhoondo
    // (application.applicant mein Freelancer ki User ID hai)
    const freelancerProfile = await FreelancerProfile.findOne({ 
      user: application.applicant 
    }).populate('user', 'name'); // Freelancer ka 'name' User model se laao

    if (!freelancerProfile) {
      return res.status(404).json({ msg: 'Freelancer profile not found' });
    }

    // 5. Sab theek hai! Application + Profile dono wapas bhejo
    res.json({
      application,
      freelancerProfile,
    });

  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Application not found' });
    }
    res.status(500).send('Server Error');
  }
});

router.patch('/:id/status', [authMiddleware, [
  check('status', 'Status is required').isIn(['Accepted', 'Rejected']),
]], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const applicationId = req.params.id;
    const { status } = req.body; // Naya status ('Accepted' ya 'Rejected')

    // 1. Application ko dhoondo
    let application = await Application.findById(applicationId);

    if (!application) {
      return res.status(404).json({ msg: 'Application not found' });
    }

    // 2. Security Check: Kya yeh application isi Client ki hai?
    if (application.client.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    // 3. Status pehle se hi 'Pending' nahi hai, toh change mat karo
    if (application.status !== 'Pending') {
      return res.status(400).json({ msg: `Application is already ${application.status}` });
    }

    // 4. Sab theek hai! Status update karo
    application.status = status;
    await application.save();

    res.json(application); // Naya, updated application wapas bhejo

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});
router.get('/submitted', authMiddleware, async (req, res) => {
  try {
    // 1. Check karo ki user 'Freelancer' hai
    if (req.user.role !== 'Freelancer') {
      return res.status(403).json({ msg: 'Only freelancers can view their submitted applications.' });
    }
    
    // 2. Woh saari applications dhoondo jahan 'applicant' (आवेदक) ki ID, logged-in user ki ID hai
    const applications = await Application.find({ applicant: req.user.id })
      .populate('post', 'title') // Post (Job/Project) se 'title' laao
      .populate('client', 'name') // Client (User model) se 'name' laao
      .sort({ createdAt: -1 })
      .lean(); // .lean() data ko fast banata hai

    // 3. Ab, har application ke Client ki Profile Picture dhoondhni hai
    const clientIds = applications.map(app => app.client._id);
    const profiles = await ClientProfile.find({ user: { $in: clientIds } })
      .select('user companyLogo');

    // 4. Ek "Lookup Map" banao (ID -> companyLogo)
    const logoMap = new Map(
      profiles.map(profile => [profile.user.toString(), profile.companyLogo])
    );

    // 5. Ab har application mein client ka 'companyLogo' "jod" (add) do
    const detailedApplications = applications.map(app => ({
      ...app,
      client: {
        ...app.client, // name pehle se hai
        companyLogo: logoMap.get(app.client._id.toString()) || null
      },
      post: {
        _id: app.post._id,
        title: app.post.title 
      }
    }));

    res.json(detailedApplications);

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});
module.exports = router;