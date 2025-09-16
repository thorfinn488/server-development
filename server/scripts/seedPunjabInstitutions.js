require('dotenv').config();
const mongoose = require('mongoose');
const Institution = require('../models/Institution');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/disaster-preparedness';

const data = [
  { name: 'Government Senior Secondary School, Chandigarh', type: 'school', city: 'Chandigarh' },
  { name: 'DAV Public School, Amritsar', type: 'school', city: 'Amritsar' },
  { name: 'Sacred Heart Senior Secondary School, Ludhiana', type: 'school', city: 'Ludhiana' },
  { name: 'Spring Dale Senior School, Amritsar', type: 'school', city: 'Amritsar' },
  { name: 'National College, Doraha', type: 'college', city: 'Ludhiana' },
  { name: 'Khalsa College, Amritsar', type: 'college', city: 'Amritsar' },
  { name: 'Punjab Engineering College, Chandigarh', type: 'college', city: 'Chandigarh' },
  { name: 'Guru Nanak Dev University', type: 'university', city: 'Amritsar' },
  { name: 'Punjabi University', type: 'university', city: 'Patiala' },
  { name: 'I.K. Gujral Punjab Technical University', type: 'university', city: 'Kapurthala' }
];

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  const docs = data.map((item) => ({
    name: item.name,
    type: item.type,
    address: {
      street: '',
      city: item.city,
      state: 'Punjab',
      pincode: '',
      country: 'India'
    },
    contact: {},
    principal: {},
    disasterCoordinator: {},
    capacity: {},
    facilities: {}
  }));

  // Upsert by name + state
  for (const inst of docs) {
    await Institution.findOneAndUpdate(
      { name: inst.name, 'address.state': 'Punjab' },
      { $setOnInsert: inst },
      { upsert: true }
    );
  }

  const count = await Institution.countDocuments({ 'address.state': 'Punjab' });
  console.log(`Punjab institutions present: ${count}`);
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});


