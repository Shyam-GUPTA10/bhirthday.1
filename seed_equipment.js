const mongoose = require('mongoose');
const Decoration = require('./models/Decoration');
require('dotenv').config();

const equipment = [
    { name: 'Party Popper', price: 60, description: 'One piece party popper', category: 'equipment', image: '🎉' },
    { name: 'Candle', price: 20, description: 'One piece candle', category: 'equipment', image: '🕯️' },
    { name: 'Sparkle Candle', price: 30, description: 'One piece sparkle candle', category: 'equipment', image: '✨' },
    { name: 'Balloon Pack', price: 50, description: 'One pack of balloons', category: 'equipment', image: '🎈' },
    { name: 'Huge Balloon', price: 10, description: 'One piece huge balloon', category: 'equipment', image: '🎈' },
    { name: 'Ribbons Pack', price: 20, description: 'One pack of ribbons', category: 'equipment', image: '🎀' },
    { name: '10 Chairs Rent', price: 100, description: 'Rent 10 chairs', category: 'equipment', image: '🪑' }
];

async function seedEquipment() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/birthday-planner');
        console.log('Connected to MongoDB');

        for (const item of equipment) {
            await Decoration.findOneAndUpdate(
                { name: item.name },
                item,
                { upsert: true, new: true }
            );
        }

        console.log('Equipment seeded successfully');
        process.exit(0);
    } catch (err) {
        console.error('Error seeding equipment:', err);
        process.exit(1);
    }
}

seedEquipment();
