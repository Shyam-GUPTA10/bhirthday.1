require('dotenv').config();
const mongoose = require('mongoose');
const Decoration = require('./models/Decoration');

const decorations = [
    // Balloon decorations
    {
        name: 'Balloon Bouquet (10 pcs)',
        category: 'balloon',
        description: 'Colorful latex balloon bouquet with ribbons',
        price: 300,
        packageTier: 'addon',
        image: '🎈'
    },
    {
        name: 'Balloon Arch',
        category: 'balloon',
        description: 'Beautiful balloon arch for entrance or stage',
        price: 1500,
        packageTier: 'addon',
        image: '🎈'
    },
    {
        name: 'Foil Number Balloons',
        category: 'balloon',
        description: 'Gold/Silver foil number balloons for age display',
        price: 500,
        packageTier: 'addon',
        image: '🎈'
    },
    {
        name: 'LED Balloons (10 pcs)',
        category: 'balloon',
        description: 'Glow-in-dark LED balloons for night parties',
        price: 800,
        packageTier: 'addon',
        image: '💡'
    },
    // Banner decorations
    {
        name: 'Custom Name Banner',
        category: 'banner',
        description: 'Personalized happy birthday banner with name',
        price: 400,
        packageTier: 'addon',
        image: '🎉'
    },
    {
        name: 'Premium Glitter Banner',
        category: 'banner',
        description: 'Gold glitter letter banner - premium feel',
        price: 700,
        packageTier: 'addon',
        image: '✨'
    },
    // Lighting
    {
        name: 'LED String Lights',
        category: 'lighting',
        description: 'Warm white fairy lights (10 meters)',
        price: 600,
        packageTier: 'addon',
        image: '💡'
    },
    {
        name: 'LED Neon Sign',
        category: 'lighting',
        description: 'Custom "Happy Birthday" neon sign',
        price: 2000,
        packageTier: 'addon',
        image: '💡'
    },
    {
        name: 'Spotlight Setup',
        category: 'lighting',
        description: 'Professional spotlights for stage/cake area',
        price: 3000,
        packageTier: 'addon',
        image: '🔦'
    },
    // Table decorations
    {
        name: 'Table Centerpiece',
        category: 'table',
        description: 'Floral/balloon centerpiece for each table',
        price: 350,
        packageTier: 'addon',
        image: '🌸'
    },
    {
        name: 'Premium Table Setting',
        category: 'table',
        description: 'Full themed table setting with covers, napkins & plates',
        price: 200,
        packageTier: 'addon',
        image: '🍽️'
    },
    // Backdrop
    {
        name: 'Sequin Backdrop',
        category: 'backdrop',
        description: 'Shimmering sequin backdrop (6x8 feet)',
        price: 2500,
        packageTier: 'addon',
        image: '🖼️'
    },
    {
        name: 'Flower Wall Backdrop',
        category: 'backdrop',
        description: 'Artificial flower wall for photo zone',
        price: 4000,
        packageTier: 'addon',
        image: '🌹'
    },
    {
        name: 'Custom Printed Backdrop',
        category: 'backdrop',
        description: 'Custom designed & printed backdrop with theme',
        price: 3500,
        packageTier: 'addon',
        image: '🎨'
    },
    // Photo Booth
    {
        name: 'Photo Booth Props Set',
        category: 'photo-booth',
        description: '30+ fun photo booth props',
        price: 500,
        packageTier: 'addon',
        image: '📸'
    },
    {
        name: 'Selfie Frame',
        category: 'photo-booth',
        description: 'Instagram-style custom selfie frame',
        price: 800,
        packageTier: 'addon',
        image: '📱'
    },
    // Stage
    {
        name: 'Mini Stage Setup',
        category: 'stage',
        description: 'Small elevated stage with draping',
        price: 5000,
        packageTier: 'addon',
        image: '🎭'
    },
    {
        name: 'Fog Machine',
        category: 'stage',
        description: 'Fog/smoke machine for dramatic effects',
        price: 1500,
        packageTier: 'addon',
        image: '🌫️'
    },
    // Theme items
    {
        name: 'Princess Theme Kit',
        category: 'theme',
        description: 'Complete princess theme decoration kit',
        price: 3000,
        packageTier: 'addon',
        image: '👸'
    },
    {
        name: 'Superhero Theme Kit',
        category: 'theme',
        description: 'Complete superhero theme decoration kit',
        price: 3000,
        packageTier: 'addon',
        image: '🦸'
    },
    {
        name: 'Unicorn Theme Kit',
        category: 'theme',
        description: 'Magical unicorn complete theme setup',
        price: 3500,
        packageTier: 'addon',
        image: '🦄'
    },
    {
        name: 'Space Explorer Theme Kit',
        category: 'theme',
        description: 'Galaxy & space themed full decoration',
        price: 3500,
        packageTier: 'addon',
        image: '🚀'
    },
    {
        name: 'Garden Party Theme Kit',
        category: 'theme',
        description: 'Beautiful garden & floral theme setup',
        price: 4000,
        packageTier: 'addon',
        image: '🌻'
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        await Decoration.deleteMany({});
        console.log('Cleared existing decorations');

        await Decoration.insertMany(decorations);
        console.log(`✅ Seeded ${decorations.length} decorations`);

        process.exit(0);
    } catch (error) {
        console.error('Seed error:', error);
        process.exit(1);
    }
};

seedDB();
