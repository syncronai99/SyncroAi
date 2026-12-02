const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const testimonialSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, default: uuidv4 },
    name: { type: String, required: true },
    role: { type: String, default: '' },
    company: { type: String, default: '' },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    text: { type: String, default: '' },
    date: { type: String, default: () => new Date().toISOString() },
    approved: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Testimonial', testimonialSchema);
