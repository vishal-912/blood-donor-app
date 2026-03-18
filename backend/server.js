const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');  // ✅ This is fine

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// DATABASE FIRST ✅
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB Error:', err));

// ROUTES AFTER DB ✅
app.use('/api/admin', require('./routes/admin'));
app.use('/api/donors', require('./routes/donors'));

// TEMP CREATE ADMIN (GET for browser) ✅
app.get('/create-admin', async (req, res) => {
  try {
    const hashed = await bcrypt.hash('admin123', 10);
    await Admin.create({ email: 'admin@blood.com', password: hashed });
    res.json({ message: '✅ Test admin created!' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/', (req, res) => res.json({ message: 'Blood Donor API Running!' }));

app.listen(5000, () => console.log('🚀 Server on port 5000'));
