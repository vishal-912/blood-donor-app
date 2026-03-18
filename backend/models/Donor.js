const mongoose = require('mongoose');

const donorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  bloodGroup: { 
    type: String, 
    required: true, 
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  city: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],  // [lng, lat]
      required: true
    }
  },
  isAvailable: { type: Boolean, default: true },
  lastDonation: { type: Date }
}, { timestamps: true });

// GEOSPATIAL INDEX
donorSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Donor', donorSchema);
