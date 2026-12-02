const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const projectSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, default: uuidv4 },
    title: { type: String, required: true },
    client: { type: String, default: '' },
    category: { type: String, default: '' },
    description: { type: String, default: '' },
    results: { type: String, default: '' },
    technologies: { type: [String], default: [] },
    image: { type: String, default: '' },
    date: { type: String, default: () => new Date().toISOString() },
    published: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
