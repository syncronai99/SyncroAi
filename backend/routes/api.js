const express = require('express');
const router = express.Router();
const path = require('path');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const config = require('../config');
const { adminAuth } = require('../middleware/auth');

const Settings = require('../models/Settings');
const Service = require('../models/Service');
const Project = require('../models/Project');
const Testimonial = require('../models/Testimonial');
const Inquiry = require('../models/Inquiry');
const sendContactEmail = require('../services/contactEmail');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, config.uploadDir),
  filename: (req, file, cb) => {
    const safeName = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${uuidv4()}-${safeName}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Public API endpoints
router.get('/testimonials', asyncHandler(async (req, res) => {
  const testimonials = await Testimonial.find({ approved: { $ne: false } }).lean();
  res.json(testimonials);
}));

router.get('/projects', asyncHandler(async (req, res) => {
  const projects = await Project.find({ published: { $ne: false } }).lean();
  res.json(projects);
}));

router.get('/services', asyncHandler(async (req, res) => {
  const services = await Service.find().lean();
  res.json(services);
}));

router.get('/settings/public', asyncHandler(async (req, res) => {
  const settings = await Settings.findOne().lean();
  res.json({
    siteName: settings ? settings.siteName : 'Syncro AI',
    tagline: settings ? settings.tagline : 'The Future of Business Automation'
  });
}));

// Contact form submission
router.post('/inquiry', asyncHandler(async (req, res) => {
  const { name, email, phone, company, service, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email and message are required' });
  }

  const inquiry = await Inquiry.create({
    id: uuidv4(),
    name,
    email,
    phone: phone || '',
    company: company || '',
    service: service || '',
    message,
    date: new Date().toISOString(),
    read: false
  });

  try {
    await sendContactEmail(inquiry);
  } catch (err) {
    console.error('Contact email delivery failed:', err.message);
    return res.status(err.code === 'EMAIL_CONFIGURATION_MISSING' ? 503 : 502).json({
      error: 'Your inquiry was saved, but the email notification could not be sent. Please try again later.'
    });
  }

  res.json({ success: true, message: 'Inquiry submitted successfully' });
}));

// Auth check
router.get('/auth/check', (req, res) => {
  res.json({ authenticated: !!(req.session && req.session.admin) });
});

// Admin login
router.post('/auth/login', asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  const settings = await Settings.findOne().lean();
  if (settings && username === settings.username && password === settings.password) {
    req.session.admin = true;
    res.json({ success: true });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
}));

// Admin logout
router.post('/auth/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

// Admin - Testimonials
router.get('/admin/testimonials', adminAuth, asyncHandler(async (req, res) => {
  const testimonials = await Testimonial.find().lean();
  res.json(testimonials);
}));

router.post('/admin/testimonials', adminAuth, asyncHandler(async (req, res) => {
  const item = await Testimonial.create({
    id: uuidv4(),
    ...req.body,
    date: new Date().toISOString(),
    approved: true
  });
  res.json({ success: true, item });
}));

router.put('/admin/testimonials/:id', adminAuth, asyncHandler(async (req, res) => {
  const updated = await Testimonial.findOneAndUpdate(
    { id: req.params.id },
    { $set: req.body },
    { new: true }
  );
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json({ success: true });
}));

router.delete('/admin/testimonials/:id', adminAuth, asyncHandler(async (req, res) => {
  await Testimonial.findOneAndDelete({ id: req.params.id });
  res.json({ success: true });
}));

// Admin - Projects
router.get('/admin/projects', adminAuth, asyncHandler(async (req, res) => {
  const projects = await Project.find().lean();
  res.json(projects);
}));

router.post('/admin/projects', adminAuth, upload.single('image'), asyncHandler(async (req, res) => {
  const technologies = req.body.technologies
    ? (Array.isArray(req.body.technologies)
      ? req.body.technologies
      : req.body.technologies.split(',').map(t => t.trim()))
    : [];

  const item = await Project.create({
    id: uuidv4(),
    title: req.body.title,
    client: req.body.client,
    category: req.body.category,
    description: req.body.description,
    results: req.body.results,
    technologies,
    image: req.file ? `/uploads/projects/${req.file.filename}` : req.body.imageUrl || '',
    date: req.body.date || new Date().toISOString(),
    published: true
  });
  res.json({ success: true, item });
}));

router.put('/admin/projects/:id', adminAuth, upload.single('image'), asyncHandler(async (req, res) => {
  const updateData = { ...req.body };
  if (req.file) {
    updateData.image = `/uploads/projects/${req.file.filename}`;
  }
  if (req.body.technologies) {
    updateData.technologies = Array.isArray(req.body.technologies)
      ? req.body.technologies
      : req.body.technologies.split(',').map(t => t.trim());
  }

  const updated = await Project.findOneAndUpdate(
    { id: req.params.id },
    { $set: updateData },
    { new: true }
  );
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json({ success: true });
}));

router.delete('/admin/projects/:id', adminAuth, asyncHandler(async (req, res) => {
  await Project.findOneAndDelete({ id: req.params.id });
  res.json({ success: true });
}));

// Admin - Inquiries
router.get('/admin/inquiries', adminAuth, asyncHandler(async (req, res) => {
  const inquiries = await Inquiry.find().lean();
  res.json(inquiries);
}));

router.put('/admin/inquiries/:id/read', adminAuth, asyncHandler(async (req, res) => {
  await Inquiry.findOneAndUpdate({ id: req.params.id }, { $set: { read: true } });
  res.json({ success: true });
}));

router.delete('/admin/inquiries/:id', adminAuth, asyncHandler(async (req, res) => {
  await Inquiry.findOneAndDelete({ id: req.params.id });
  res.json({ success: true });
}));

// Admin - Services
router.get('/admin/services', adminAuth, asyncHandler(async (req, res) => {
  const services = await Service.find().lean();
  res.json(services);
}));

router.put('/admin/services/:id', adminAuth, asyncHandler(async (req, res) => {
  const updated = await Service.findOneAndUpdate(
    { id: req.params.id },
    { $set: req.body },
    { new: true }
  );
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json({ success: true });
}));

router.post('/admin/services', adminAuth, asyncHandler(async (req, res) => {
  const item = await Service.create({
    id: uuidv4(),
    ...req.body
  });
  res.json({ success: true, item });
}));

router.delete('/admin/services/:id', adminAuth, asyncHandler(async (req, res) => {
  await Service.findOneAndDelete({ id: req.params.id });
  res.json({ success: true });
}));

// Admin - Settings
router.get('/admin/settings', adminAuth, asyncHandler(async (req, res) => {
  const settings = await Settings.findOne().lean();
  res.json(settings || {});
}));

router.put('/admin/settings', adminAuth, asyncHandler(async (req, res) => {
  const settings = await Settings.findOne();
  if (!settings) return res.status(404).json({ error: 'Settings not found' });

  const { username, password, newPassword, siteName, tagline } = req.body;
  if (newPassword) {
    if (password !== settings.password) {
      return res.status(401).json({ error: 'Current password incorrect' });
    }
    settings.password = newPassword;
  }
  if (username) settings.username = username;
  if (siteName) settings.siteName = siteName;
  if (tagline) settings.tagline = tagline;

  await settings.save();
  res.json({ success: true });
}));

module.exports = router;
