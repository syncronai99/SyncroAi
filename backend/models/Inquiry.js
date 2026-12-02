const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const inquirySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, default: uuidv4 },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: '' },
    company: { type: String, default: '' },
    service: { type: String, default: '' },
    message: { type: String, required: true },
    date: { type: String, default: () => new Date().toISOString() },
    read: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Inquiry', inquirySchema);
