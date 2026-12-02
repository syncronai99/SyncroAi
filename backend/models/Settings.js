const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, default: 'syncro' },
    password: { type: String, required: true, default: '2006' },
    siteName: { type: String, required: true, default: 'Syncro AI' },
    tagline: { type: String, required: true, default: 'The Future of Business Automation' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
