const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
    email: {
        type: String,
        lowercase: true,
        default: ''
    },
    phone: {
        type: String,
        default: ''
    },
    otp: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['verification', 'phone-verification', 'password-reset'],
        default: 'verification'
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 600 // OTP expires after 10 minutes
    }
});

module.exports = mongoose.model('OTP', otpSchema);
