const mongoose = require('mongoose');
const AgeGroupContent = require('../models/AgeGroupContent');
const AgeGroupContentService = require('../services/ageGroupContentService');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/disaster-preparedness', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const disasterTypes = ['earthquake', 'flood', 'fire', 'cyclone', 'tsunami', 'landslide', 'drought', 'heatwave', 'coldwave'];
const regions = ['north', 'south', 'east', 'west', 'northeast', 'central', 'all'];

const seedAgeGroupContent = async () => {
  try {
    console.log('Starting age group content seeding...');

    // Clear existing content
    await AgeGroupContent.deleteMany({});
    console.log('Cleared existing age group content');

    // Generate content for each disaster type and region
    for (const disasterType of disasterTypes) {
      for (const region of regions) {
        console.log(`Generating content for ${disasterType} in ${region}...`);
        
        try {
          const contents = await AgeGroupContentService.createContentForAllAgeGroups(disasterType, region);
          console.log(`✓ Generated ${contents.length} content pieces for ${disasterType} in ${region}`);
        } catch (error) {
          console.error(`✗ Error generating content for ${disasterType} in ${region}:`, error.message);
        }
      }
    }

    // Get final count
    const totalContent = await AgeGroupContent.countDocuments();
    console.log(`\n✅ Age group content seeding completed!`);
    console.log(`📊 Total content pieces created: ${totalContent}`);

    // Show breakdown by age group
    const ageGroupStats = await AgeGroupContent.aggregate([
      { $group: { _id: '$ageGroup', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    console.log('\n📈 Content by Age Group:');
    ageGroupStats.forEach(stat => {
      console.log(`  ${stat._id}: ${stat.count} pieces`);
    });

    // Show breakdown by disaster type
    const disasterStats = await AgeGroupContent.aggregate([
      { $group: { _id: '$disasterType', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    console.log('\n🌪️ Content by Disaster Type:');
    disasterStats.forEach(stat => {
      console.log(`  ${stat._id}: ${stat.count} pieces`);
    });

  } catch (error) {
    console.error('Error seeding age group content:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Run the seeder
connectDB().then(() => {
  seedAgeGroupContent();
});

module.exports = { seedAgeGroupContent };
