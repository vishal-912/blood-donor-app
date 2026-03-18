const express = require('express');
const Donor = require('../models/Donor');
const router = express.Router();

// ADD DONOR
router.post('/', async (req, res) => {
  try {
    const donor = new Donor(req.body);
    await donor.save();
    res.status(201).json({ success: true, donor });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// SEARCH/FILTER DONORS
router.get('/', async (req, res) => {
  try {
    const { bloodGroup, city } = req.query;
    const query = { isAvailable: true };
    
    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (city) query.city = city;
    
    const donors = await Donor.find(query);
    res.json({ success: true, donors });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// TOTAL COUNT
router.get('/count', async (req, res) => {
  try {
    const count = await Donor.countDocuments({ isAvailable: true });
    res.json({ success: true, count });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// RADIUS SEARCH (NEW)
router.get('/nearby', async (req, res) => {
  try {
    const { lat, lng, radius = 10000, bloodGroup } = req.query; // radius in meters (10km default)
    
    const query = {
      isAvailable: true,
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseInt(radius)
        }
      }
    };
    
    if (bloodGroup) query.bloodGroup = bloodGroup;
    
    const donors = await Donor.find(query).limit(20);
    res.json({ success: true, donors });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
// 🔥 TEST ROUTE - DELETE AFTER DEMO
router.get('/test-ahmedabad', async (req, res) => {
  try {
    const testDonor = {
      name: 'Ahmedabad Emergency O+',
      bloodGroup: 'O+',
      city: 'Ahmedabad',
      phone: '9876543210',
      email: `ahmedabad-test-${Date.now()}@demo.com`,
      location: {
        type: 'Point',
        coordinates: [72.5714, 23.0225]  // 👈 AHMEDABAD GPS (900KM from Sonipat!)
      }
    };
    
    const donor = new Donor(testDonor);
    await donor.save();
    res.json({ success: true, message: '✅ Ahmedabad donor added!', donor });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
