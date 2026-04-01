require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const adminEmail = 'vu1f2425010@pvppcoe.ac.in';
        const adminUsername = 'shyam gupta';
        const adminPassword = 'shyam10000';

        // Check if admin already exists
        let admin = await User.findOne({ email: adminEmail });

        if (admin) {
            console.log('Admin already exists. Updating password...');
            admin.password = adminPassword;
            admin.username = adminUsername;
            admin.isVerified = true;
            await admin.save();
            console.log('Admin updated successfully! ✅');
        } else {
            console.log('Admin not found. Creating new admin...');
            admin = await User.create({
                username: adminUsername,
                email: adminEmail,
                password: adminPassword,
                isVerified: true,
                role: 'admin'
            });
            console.log('Admin created successfully! ✅');
        }

        console.log('\nAdmin Details:');
        console.log(`Email: ${adminEmail}`);
        console.log(`Username: ${adminUsername}`);
        console.log(`Password: ${adminPassword}`);
        console.log('----------------------------');

        process.exit(0);
    } catch (error) {
        console.error('Seed error:', error);
        process.exit(1);
    }
};

seedAdmin();
