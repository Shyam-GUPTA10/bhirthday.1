require('dotenv').config();
const mongoose = require('mongoose');
const Decoration = require('./models/Decoration');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/birthday-planner';

const defaultAddons = [
  // Balloons
  { name: 'Basic Balloon Bouquet', category: 'balloon', description: 'Colorful set of 10 latex balloons tied together in a beautiful bouquet', price: 299, image: '🎈', packageTier: 'addon', isActive: true },
  { name: 'Foil Balloon Set', category: 'balloon', description: 'Set of 5 shiny foil balloons with number & shape options', price: 499, image: '✨', packageTier: 'addon', isActive: true },
  { name: 'Balloon Arch (50 balloons)', category: 'balloon', description: 'Stunning balloon arch in your color theme, perfect for photo backdrops', price: 1499, image: '🌈', packageTier: 'addon', isActive: true },
  { name: 'Balloon Ceiling Cover', category: 'balloon', description: 'Full ceiling coverage with helium balloons – floating wonderland effect', price: 2499, image: '☁️', packageTier: 'addon', isActive: true },

  // Lighting
  { name: 'LED Fairy Lights String', category: 'lighting', description: '5m warm white LED fairy lights for a magical ambiance', price: 349, image: '💡', packageTier: 'addon', isActive: true },
  { name: 'LED Neon Name Sign', category: 'lighting', description: 'Custom LED neon sign with name of birthday person (up to 10 chars)', price: 999, image: '🔆', packageTier: 'addon', isActive: true },
  { name: 'Spotlights (Set of 4)', category: 'lighting', description: 'Colored spotlight set to highlight the stage and cake table', price: 799, image: '🔦', packageTier: 'addon', isActive: true },

  // Backdrops
  { name: 'Happy Birthday Backdrop', category: 'backdrop', description: 'Premium printed Happy Birthday backdrop banner (7ft x 5ft)', price: 599, image: '🖼️', packageTier: 'addon', isActive: true },
  { name: 'Custom Printed Backdrop', category: 'backdrop', description: 'Fully customizable printed backdrop with your photos and theme', price: 999, image: '🎨', packageTier: 'addon', isActive: true },
  { name: 'Flower Wall Backdrop', category: 'backdrop', description: 'Gorgeous artificial flower wall backdrop for premium photos', price: 1999, image: '🌸', packageTier: 'addon', isActive: true },

  // Photo Booth
  { name: 'Photo Booth Props Kit', category: 'photo-booth', description: 'Fun props box with 20+ items: hats, glasses, mustaches, and signs', price: 399, image: '📸', packageTier: 'addon', isActive: true },
  { name: 'Selfie Frame Stand', category: 'photo-booth', description: 'Decorated wooden frame stand for group selfies and photos', price: 699, image: '🖼️', packageTier: 'addon', isActive: true },

  // Theme
  { name: 'Table Centerpiece (set of 5)', category: 'theme', description: 'Themed table centerpiece set matching your party color scheme', price: 799, image: '🌟', packageTier: 'addon', isActive: true },
  { name: 'Welcome Board with Photo', category: 'theme', description: 'Beautiful personalized welcome board with birthday person photo', price: 499, image: '📋', packageTier: 'addon', isActive: true },
  { name: 'Cake Table Decoration', category: 'theme', description: 'Premium cake table setup with tulle skirt, flowers and draping', price: 899, image: '🎂', packageTier: 'addon', isActive: true },
  { name: 'Entry Arch Decoration', category: 'theme', description: 'Grand entry arch with balloons, flowers and name banner', price: 1299, image: '🚪', packageTier: 'addon', isActive: true },

  // Equipment
  { name: 'Bluetooth Speaker', category: 'equipment', description: 'Portable waterproof Bluetooth speaker with 10hr battery', price: 499, image: '🔊', packageTier: 'addon', isActive: true },
  { name: 'Fog Machine', category: 'equipment', description: 'Professional fog/smoke machine for dramatic effect', price: 799, image: '💨', packageTier: 'addon', isActive: true },
  { name: 'Projector & Screen', category: 'equipment', description: 'HD projector with 80" screen to play slideshows or videos', price: 1499, image: '📽️', packageTier: 'addon', isActive: true },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const existing = await Decoration.countDocuments({ packageTier: 'addon' });
    if (existing > 0) {
      console.log(`⚠️  Found ${existing} existing addon decorations. Skipping seed to avoid duplicates.`);
      console.log('   If you want to re-seed, delete existing decorations from admin panel first.');
    } else {
      await Decoration.insertMany(defaultAddons);
      console.log(`🎉 Successfully seeded ${defaultAddons.length} decoration add-ons!`);
    }

    await mongoose.disconnect();
    console.log('✅ Done!');
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
