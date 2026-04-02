const mongoose = require('mongoose');

// Cache connection across serverless function invocations (critical for Vercel)
let cachedConnection = null;

const connectDB = async () => {
    // Return cached connection if already established
    if (cachedConnection && mongoose.connection.readyState === 1) {
        return cachedConnection;
    }

    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 10000,
            socketTimeoutMS: 45000,
        });
        cachedConnection = conn;
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        return conn;
    } catch (error) {
        console.error(`❌ MongoDB Connection Error: ${error.message}`);
        if (error.message.includes('ECONNREFUSED')) {
            console.log('💡 TIP: Check if your CURRENT public IP is whitelisted on MongoDB Atlas.');
            console.log('💡 TIP: For Vercel, set MongoDB Atlas Network Access to allow 0.0.0.0/0 (all IPs).');
        } else if (error.message.includes('getaddrinfo')) {
            console.log('💡 TIP: There seems to be a DNS issue resolving your MongoDB host.');
        }
        // Throw the error so the server or middleware knows the connection failed
        throw error;
    }
};

module.exports = connectDB;
