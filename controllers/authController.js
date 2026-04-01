const User = require('../models/User');
const OTP = require('../models/OTP');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const twilio = require('twilio');

// Generate JWT token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE || '7d'
    });
};

// Generate 6-digit OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP email
const sendOTPEmail = async (email, otp) => {
    try {
        const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT,
            secure: false,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        await transporter.sendMail({
            from: process.env.EMAIL_FROM || 'Birthday Planner <noreply@birthdayplanner.com>',
            to: email,
            subject: '🎂 Birthday Planner - Email Verification OTP',
            html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); border-radius: 16px; overflow: hidden;">
          <div style="background: linear-gradient(135deg, #e94560, #ff6b6b); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">🎂 Birthday Planner</h1>
            <p style="color: rgba(255,255,255,0.9); margin-top: 8px;">Email Verification</p>
          </div>
          <div style="padding: 40px 30px; text-align: center;">
            <p style="color: #b8c5d6; font-size: 16px; margin-bottom: 30px;">Your verification code is:</p>
            <div style="background: rgba(233, 69, 96, 0.1); border: 2px solid #e94560; border-radius: 12px; padding: 20px; display: inline-block;">
              <h2 style="color: #e94560; font-size: 36px; letter-spacing: 8px; margin: 0; font-family: monospace;">${otp}</h2>
            </div>
            <p style="color: #7a8ba3; margin-top: 30px; font-size: 14px;">This code expires in <strong style="color: #e94560;">10 minutes</strong>.</p>
            <p style="color: #5a6a7a; font-size: 12px; margin-top: 20px;">If you didn't request this, please ignore this email.</p>
          </div>
        </div>
      `
        });
        return true;
    } catch (error) {
        console.error('Email send error:', error);
        return false;
    }
};

// Send OTP via SMS using Twilio
const sendPhoneOTP = async (phone, otp) => {
    try {
        const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
        await client.messages.create({
            body: `Your Birthday Planner verification code is: ${otp}. Valid for 10 minutes. Do not share this with anyone.`,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: phone
        });
        return true;
    } catch (error) {
        console.error('SMS send error:', error.message);
        return false;
    }
};

// @route POST /api/auth/register
exports.register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Restriction: Only @gmail.com and @pvppcoe.ac.in
        const lowerEmail = email.toLowerCase();
        if (!lowerEmail.endsWith('@gmail.com') && !lowerEmail.endsWith('@pvppcoe.ac.in')) {
            return res.status(400).json({
                success: false,
                message: 'Access Restricted: Only @gmail.com and @pvppcoe.ac.in accounts are permitted.'
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: existingUser.email === email
                    ? 'Email already registered'
                    : 'Username already taken'
            });
        }

        // Create user
        const { phone, isPhoneVerified } = req.body;
        const user = await User.create({
            username,
            email,
            password,
            phone: phone || '',
            isPhoneVerified: isPhoneVerified || false
        });

        // Generate and save OTP
        const otp = generateOTP();
        await OTP.create({ email, otp, type: 'verification' });

        // Send OTP email
        const emailSent = await sendOTPEmail(email, otp);

        if (emailSent) {
            res.status(201).json({
                success: true,
                message: 'Registration successful! Please check your email for the verification code.',
                userId: user._id,
                email: user.email,
                requiresVerification: true
            });
        } else {
            // For production security, never return the OTP if the service fails
            res.status(500).json({
                success: false,
                message: 'Account created, but we could not send the verification email. Please try resending the OTP or use a valid email.'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Registration failed'
        });
    }
};

// @route POST /api/auth/verify-otp
exports.verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        // Find OTP record
        const otpRecord = await OTP.findOne({ email, otp, type: 'verification' });

        if (!otpRecord) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP'
            });
        }

        // Mark user as verified
        const user = await User.findOneAndUpdate(
            { email },
            { isVerified: true },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Delete used OTP
        await OTP.deleteMany({ email, type: 'verification' });

        // Generate token
        const token = generateToken(user._id);

        res.status(200).json({
            success: true,
            message: 'Email verified successfully!',
            token,
            user: { id: user._id, username: user.username, email: user.email, isVerified: user.isVerified, role: user.role }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'OTP verification failed'
        });
    }
};

// @route POST /api/auth/resend-otp
exports.resendOTP = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (user.isVerified) {
            return res.status(400).json({
                success: false,
                message: 'Email already verified'
            });
        }

        // Delete old OTPs
        await OTP.deleteMany({ email, type: 'verification' });

        // Generate and save new OTP
        const otp = generateOTP();
        await OTP.create({ email, otp, type: 'verification' });

        const emailSent = await sendOTPEmail(email, otp);

        if (emailSent) {
            res.status(200).json({
                success: true,
                message: 'A new verification code has been sent to your email!'
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Failed to send the verification email. Please check your contact details or try again later.'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to resend OTP'
        });
    }
};

// @route POST /api/auth/login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user with password
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Check if verified
        if (!user.isVerified) {
            // Send new OTP
            const otp = generateOTP();
            await OTP.deleteMany({ email, type: 'verification' });
            await OTP.create({ email, otp, type: 'verification' });
            const emailSent = await sendOTPEmail(email, otp);

            if (emailSent) {
                return res.status(403).json({
                    success: false,
                    message: 'Email not verified. A new verification code has been sent to your email.',
                    requiresVerification: true,
                    email: user.email
                });
            } else {
                return res.status(403).json({
                    success: false,
                    message: 'Email not verified, and we could not send a new code. Please try again later or contact support.',
                    requiresVerification: true,
                    email: user.email
                });
            }
        }

        // Generate token
        const token = generateToken(user._id);

        res.status(200).json({
            success: true,
            message: 'Login successful!',
            token,
            user: { id: user._id, username: user.username, email: user.email, isVerified: user.isVerified, role: user.role }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Login failed'
        });
    }
};

// @route GET /api/auth/me
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        res.status(200).json({
            success: true,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                isVerified: user.isVerified,
                phone: user.phone,
                createdAt: user.createdAt
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to get user info'
        });
    }
};

// @route PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
    try {
        const { username, phone } = req.body;
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { username, phone },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Profile updated!',
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                phone: user.phone
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Update failed'
        });
    }
};

// @route POST /api/auth/send-phone-otp
exports.sendPhoneOTP = async (req, res) => {
    try {
        const { phone } = req.body;

        if (!phone || phone.replace(/\D/g, '').length < 10) {
            return res.status(400).json({ success: false, message: 'A valid phone number is required' });
        }

        // Ensure phone starts with country code (+91 for India by default)
        const digits = phone.replace(/\D/g, '');
        const fullPhone = phone.startsWith('+') ? phone : `+91${digits}`;

        // Delete existing phone OTPs
        await OTP.deleteMany({ phone: fullPhone, type: 'phone-verification' });

        // Generate and save OTP
        const otp = generateOTP();
        await OTP.create({ phone: fullPhone, otp, type: 'phone-verification' });

        // Send SMS via Twilio
        const smsSent = await sendPhoneOTP(fullPhone, otp);

        if (smsSent) {
            res.status(200).json({ 
                success: true, 
                message: `Verification code sent to ${fullPhone}! 📱` 
            });
        } else {
            res.status(500).json({ 
                success: false, 
                message: 'Failed to send verification SMS. Please ensure your phone number is correct or try again.' 
            });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || 'Failed to send phone OTP' });
    }
};

// @route POST /api/auth/verify-phone-otp
exports.verifyPhoneOTP = async (req, res) => {
    try {
        const { phone, otp } = req.body;
        const digits = phone.replace(/\D/g, '');
        const fullPhone = phone.startsWith('+') ? phone : `+91${digits}`;

        const otpRecord = await OTP.findOne({ phone: fullPhone, otp, type: 'phone-verification' });

        if (!otpRecord) {
            return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
        }

        // If user is logged in (has auth token), update their phone on their account
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            try {
                const jwt = require('jsonwebtoken');
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                await User.findByIdAndUpdate(decoded.id, { phone: fullPhone, isPhoneVerified: true });
            } catch (e) { /* ignore invalid token */ }
        }

        // Delete used OTP
        await OTP.deleteMany({ phone: fullPhone, type: 'phone-verification' });

        res.status(200).json({ success: true, message: 'Phone number verified successfully! ✅' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || 'Phone OTP verification failed' });
    }
};

// @route POST /api/auth/login-phone
exports.loginWithPhone = async (req, res) => {
    try {
        const { phone, otp } = req.body;
        if (!phone || !otp) {
            return res.status(400).json({ success: false, message: 'Phone and OTP are required' });
        }

        const digits = phone.replace(/\D/g, '');
        const fullPhone = phone.startsWith('+') ? phone : `+91${digits}`;

        const otpRecord = await OTP.findOne({ phone: fullPhone, otp, type: 'phone-verification' });

        if (!otpRecord) {
            return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
        }

        // Find user by phone
        const user = await User.findOne({ phone: fullPhone });

        if (!user) {
            return res.status(404).json({ success: false, message: 'No account found with this phone number. Please register first.' });
        }

        // Delete used OTP
        await OTP.deleteMany({ phone: fullPhone, type: 'phone-verification' });

        // Ensure user's phone is marked as verified
        if (!user.isPhoneVerified) {
            user.isPhoneVerified = true;
            await user.save();
        }

        // Generate token
        const token = generateToken(user._id);

        res.status(200).json({
            success: true,
            message: 'Phone Login successful!',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                isVerified: user.isVerified,
                phone: user.phone,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message || 'Phone login failed' });
    }
};
