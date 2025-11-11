// controllers/postController.js

// 1. Saare Models ko import karein
const Project = require('../models/Project');
const Job = require('../models/Job');
const ClientProfile = require('../models/ClientProfile');
const { validationResult } = require('express-validator');

// --- (NAYA IMPORT) ---
// Humein 'Application' model ki zaroorat padegi
const Application = require('../models/Application');

// === FUNCTION 1: Create Project ===
// (Pehle jaisa hi, koi change nahi)
exports.createProject = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { title, description, skillsRequired, budgetType, budget } = req.body;
  
  try {
    const newProject = new Project({
      client: req.user.id, // Auth middleware se
      title,
      description,
      skillsRequired: skillsRequired.split(',').map(skill => skill.trim()),
      budgetType,
      budget
    });

    const project = await newProject.save();
    res.json(project);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// === FUNCTION 2: Create Job ===
// (Pehle jaisa hi, koi change nahi)
exports.createJob = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { title, description, skillsRequired, jobType, salary, location } = req.body;

  try {
    const newJob = new Job({
      client: req.user.id, // Auth middleware se
      title,
      description,
      skillsRequired: skillsRequired.split(',').map(skill => skill.trim()),
      jobType,
      salary,
      location
    });

    const job = await newJob.save();
    res.json(job);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// === FUNCTION 3: Get All Projects (Logo ke sath) ===
// (Pehle jaisa hi, koi change nahi)
exports.getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('client', 'name')
      .sort({ createdAt: -1 })
      .lean(); 

    const clientIds = projects.map(p => p.client._id);
    const profiles = await ClientProfile.find({ user: { $in: clientIds } })
      .select('user companyLogo');

    const logoMap = new Map(
      profiles.map(profile => [profile.user.toString(), profile.companyLogo])
    );

    const projectsWithLogo = projects.map(project => ({
      ...project,
      client: {
        ...project.client,
        companyLogo: logoMap.get(project.client._id.toString()) || null 
      }
    }));

    res.json(projectsWithLogo);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// === FUNCTION 4: Get All Jobs (Logo ke sath) ===
// (Pehle jaisa hi, koi change nahi)
exports.getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate('client', 'name')
      .sort({ createdAt: -1 })
      .lean();

    const clientIds = jobs.map(j => j.client._id);
    const profiles = await ClientProfile.find({ user: { $in: clientIds } })
      .select('user companyLogo');

    const logoMap = new Map(
      profiles.map(profile => [profile.user.toString(), profile.companyLogo])
    );

    const jobsWithLogo = jobs.map(job => ({
      ...job,
      client: {
        ...job.client,
        companyLogo: logoMap.get(job.client._id.toString()) || null
      }
    }));

    res.json(jobsWithLogo);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// === FUNCTION 5: Get Job By ID (YAHAN UPDATE HAI) ===
exports.getJobById = async (req, res) => {
  try {
    const jobId = req.params.id;
    // (A) Logged-in user (Freelancer) ki ID nikalo
    const freelancerId = req.user.id; 

    // 1. Job dhoondo
    const job = await Job.findById(jobId).populate('client', 'name');
    if (!job) {
      return res.status(404).json({ msg: 'Job not found' });
    }
    
    // 2. Client Profile dhoondo
    const profile = await ClientProfile.findOne({ user: job.client._id })
      .select('companyLogo');

    // --- (NAYA STEP) ---
    // 3. Check karo kya freelancer ne apply kiya hai
    const application = await Application.findOne({
      applicant: freelancerId,
      post: jobId,
    });
    
    // 4. Status set karo
    const applicationStatus = application ? application.status : null; // 'Pending', 'Accepted', ya 'null'
    // --- (NAYA STEP END) ---

    // 5. Job data aur Client data ko "merge" (jod) karo
    const jobDetails = {
      ...job.toObject(), 
      client: {
        _id: job.client._id,
        name: job.client.name,
        companyLogo: profile ? profile.companyLogo : null 
      },
      applicationStatus: applicationStatus, // (Naya data yahan add kiya)
    };

    res.json(jobDetails);

  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Job not found' });
    }
    res.status(500).send('Server Error');
  }
};

// === FUNCTION 6: Get Project By ID (YAHAN BHI UPDATE HAI) ===
exports.getProjectById = async (req, res) => {
  try {
    const projectId = req.params.id;
    // (A) Logged-in user (Freelancer) ki ID nikalo
    const freelancerId = req.user.id; 

    // 1. Project ko ID se dhoondo
    const project = await Project.findById(projectId)
      .populate('client', 'name');
    if (!project) {
      return res.status(404).json({ msg: 'Project not found' });
    }
    
    // 2. Client ka Profile (aur Logo) dhoondo
    const profile = await ClientProfile.findOne({ user: project.client._id })
      .select('companyLogo');

    // --- (NAYA STEP) ---
    // 3. Check karo kya freelancer ne apply kiya hai
    const application = await Application.findOne({
      applicant: freelancerId,
      post: projectId,
    });
    
    // 4. Status set karo
    const applicationStatus = application ? application.status : null;
    // --- (NAYA STEP END) ---

    // 5. Project data aur Client data ko "merge" (jod) karo
    const projectDetails = {
      ...project.toObject(), 
      client: {
        _id: project.client._id,
        name: project.client.name,
        companyLogo: profile ? profile.companyLogo : null 
      },
      applicationStatus: applicationStatus, // (Naya data yahan add kiya)
    };

    res.json(projectDetails);

  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Project not found' });
    }
    res.status(500).send('Server Error');
  }
};