const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const serviceSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, default: uuidv4 },
    title: { type: String, required: true },
    icon: { type: String, default: 'cpu' },
    description: { type: String, default: '' },
    features: { type: [String], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);
