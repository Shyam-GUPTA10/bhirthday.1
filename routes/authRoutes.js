const express = require('express');
const router = express.Router();
const {
    register,
    verifyOTP,
    resendOTP,
    login,
    getMe,
    updateProfile,
    sendPhoneOTP,
    verifyPhoneOTP,
    loginWithPhone
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/verify-otp', verifyOTP);
router.post('/resend-otp', resendOTP);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);

// Phone OTP routes (no auth required to send, optional auth to verify and save)
router.post('/send-phone-otp', sendPhoneOTP);
router.post('/verify-phone-otp', verifyPhoneOTP);
router.post('/login-phone', loginWithPhone);

module.exports = router;

