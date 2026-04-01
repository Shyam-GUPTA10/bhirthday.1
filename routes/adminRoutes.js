const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Booking = require('../models/Booking');
const Decoration = require('../models/Decoration');
const { protect } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

// Multer config — use memory storage (Vercel has a read-only filesystem)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|webp/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only images (jpeg, jpg, png, webp) are allowed!'));
    }
});

// Middleware to check if user is admin
const admin = async (req, res, next) => {
    // Check if user has admin role
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        // Fallback for the primary account
        if (req.user && req.user.email === 'vu1f2425010@pvppcoe.ac.in') {
            next();
        } else {
            res.status(403).json({
                success: false,
                message: 'Access denied. Admin only.'
            });
        }
    }
};

// @route GET /api/admin/stats
router.get('/stats', protect, admin, async (req, res) => {
    try {
        const userCount = await User.countDocuments();
        const bookingCount = await Booking.countDocuments();
        const decorationCount = await Decoration.countDocuments();

        const totalRevenue = await Booking.aggregate([
            { $match: { status: { $ne: 'cancelled' } } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);

        const bookingsByStatus = await Booking.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        res.status(200).json({
            success: true,
            stats: {
                users: userCount,
                bookings: bookingCount,
                decorations: decorationCount,
                revenue: totalRevenue[0]?.total || 0,
                bookingsByStatus
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route GET /api/admin/users
router.get('/users', protect, admin, async (req, res) => {
    try {
        const users = await User.find().sort('-createdAt');
        res.status(200).json({ success: true, users });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route DELETE /api/admin/users/:id
router.delete('/users/:id', protect, admin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Don't delete Super Admin
        if (user.email === 'vu1f2425010@pvppcoe.ac.in') {
            return res.status(403).json({ success: false, message: 'You cannot delete the Super Admin!' });
        }

        // Don't delete self
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'You cannot delete yourself!' });
        }

        // Delete all bookings for this user too
        await Booking.deleteMany({ user: user._id });
        await User.findByIdAndDelete(req.params.id);

        res.status(200).json({ success: true, message: 'User and their bookings removed successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route PATCH /api/admin/users/:id/role
router.patch('/users/:id/role', protect, admin, async (req, res) => {
    try {
        const { role } = req.body;
        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ success: false, message: 'Invalid role' });
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Only Super Admin can change roles
        if (req.user.email !== 'vu1f2425010@pvppcoe.ac.in') {
            return res.status(403).json({ success: false, message: 'Only the Super Admin can change user roles!' });
        }

        // Don't change Super Admin role
        if (user.email === 'vu1f2425010@pvppcoe.ac.in') {
            return res.status(403).json({ success: false, message: 'You cannot change the Super Admin role!' });
        }

        user.role = role;
        await user.save();

        res.status(200).json({ success: true, message: `User role updated to ${role}`, user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route GET /api/admin/users/:id
router.get('/users/:id', protect, admin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.status(200).json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route PATCH /api/admin/users/:id
router.patch('/users/:id', protect, admin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Don't allow updating Super Admin email/details via this general endpoint
        if (user.email === 'vu1f2425010@pvppcoe.ac.in' && req.user.email !== 'vu1f2425010@pvppcoe.ac.in') {
            return res.status(403).json({ success: false, message: 'You cannot edit the Super Admin!' });
        }

        const updates = ['username', 'email', 'phone', 'isVerified', 'isPhoneVerified'];
        updates.forEach(field => {
            if (req.body[field] !== undefined) {
                user[field] = req.body[field];
            }
        });

        await user.save();
        res.status(200).json({ success: true, message: 'User details updated successfully', user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route GET /api/admin/bookings
router.get('/bookings', protect, admin, async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('user', 'username email')
            .sort('-createdAt');
        res.status(200).json({ success: true, bookings });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route PATCH /api/admin/bookings/:id
router.patch('/bookings/:id', protect, admin, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found' });
        }

        // List of all editable fields in Booking model
        const editableFields = [
            'birthdayPerson', 'eventDate', 'eventTime', 'venue', 'venueAddress',
            'installationAddress', 'guestCount', 'packageType', 'selectedDecorations',
            'customRequirements', 'status', 'paymentStatus', 'theme', 'cakeType', 'specialNotes'
        ];

        // Update fields if provided in request body
        editableFields.forEach(field => {
            if (req.body[field] !== undefined) {
                booking[field] = req.body[field];
            }
        });

        // If decorations updated, recalculate cost
        if (req.body.selectedDecorations) {
            let decorationCost = 0;
            for (const item of req.body.selectedDecorations) {
                const dec = await Decoration.findById(item.decoration);
                if (dec) {
                    decorationCost += dec.price * (item.quantity || 1);
                }
            }
            booking.decorationCost = decorationCost;
        }

        await booking.save();
        res.status(200).json({ success: true, booking });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route DELETE /api/admin/bookings/:id
router.delete('/bookings/:id', protect, admin, async (req, res) => {
    try {
        await Booking.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: 'Booking removed successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

/* ── Decoration CRUD ── */
// @route GET /api/admin/decorations
router.get('/decorations', protect, admin, async (req, res) => {
    try {
        const decorations = await Decoration.find().sort('category name');
        res.status(200).json({ success: true, decorations });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route POST /api/admin/decorations
router.post('/decorations', protect, admin, async (req, res) => {
    try {
        const decoration = await Decoration.create(req.body);
        res.status(201).json({ success: true, decoration });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route PATCH /api/admin/decorations/:id
router.patch('/decorations/:id', protect, admin, async (req, res) => {
    try {
        const decoration = await Decoration.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json({ success: true, decoration });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route DELETE /api/admin/decorations/:id
router.delete('/decorations/:id', protect, admin, async (req, res) => {
    try {
        await Decoration.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: 'Decoration removed successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route POST /api/admin/decorations/:id/upload
// Files are stored as base64 data URLs in MongoDB (Vercel has no persistent disk)
router.post('/decorations/:id/upload', protect, admin, upload.array('photos', 10), async (req, res) => {
    try {
        const decoration = await Decoration.findById(req.params.id);
        if (!decoration) {
            return res.status(404).json({ success: false, message: 'Decoration not found' });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ success: false, message: 'No files uploaded' });
        }

        // Convert uploaded buffers to base64 data URLs for storage in MongoDB
        const newPhotos = req.files.map(file => {
            const base64 = file.buffer.toString('base64');
            return `data:${file.mimetype};base64,${base64}`;
        });

        decoration.previousWork = [...(decoration.previousWork || []), ...newPhotos];
        await decoration.save();

        res.status(200).json({
            success: true,
            message: 'Photos uploaded successfully',
            photos: newPhotos,
            decoration
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route PATCH /api/admin/bookings/:id/start-installation
router.patch('/bookings/:id/start-installation', protect, admin, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

        booking.status = 'in-progress';
        booking.installationStartTime = new Date();
        await booking.save();

        res.status(200).json({ success: true, message: 'Installation started!', booking });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route PATCH /api/admin/bookings/:id/complete-installation
router.patch('/bookings/:id/complete-installation', protect, admin, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

        booking.status = 'completed';
        booking.installationEndTime = new Date();
        
        // Logic for 30-min guarantee refund
        const durationMs = booking.installationEndTime - booking.installationStartTime;
        const durationMins = durationMs / (1000 * 60);
        
        if (durationMins > 30) {
            // Guarantee violated! Automatic refund of laborCost
            booking.isGuaranteeRefunded = true;
            // Deduct from total
            booking.totalAmount -= booking.laborCost;
            booking.specialNotes = (booking.specialNotes || '') + '\n[30-MIN GUARANTEE REFUND APPLIED]';
        }

        await booking.save();
        res.status(200).json({ success: true, message: 'Installation completed!', durationMins, booking });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route DELETE /api/admin/decorations/:id/previous-work
// Photos are stored as data URLs in MongoDB — just remove from array (no disk cleanup needed)
router.delete('/decorations/:id/previous-work', protect, admin, async (req, res) => {
    try {
        const { photoUrl } = req.body;
        const decoration = await Decoration.findById(req.params.id);
        if (!decoration) {
            return res.status(404).json({ success: false, message: 'Decoration not found' });
        }

        decoration.previousWork = decoration.previousWork.filter(url => url !== photoUrl);
        await decoration.save();
        res.status(200).json({ success: true, message: 'Photo removed', decoration });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route GET /api/admin/financials
router.get('/financials', protect, admin, async (req, res) => {
    try {
        const startOfYear = new Date(new Date().getFullYear(), 0, 1);
        
        // Aggregate monthly revenue
        const monthlyStats = await Booking.aggregate([
            { 
                $match: { 
                    status: { $ne: 'cancelled' },
                    eventDate: { $gte: startOfYear }
                } 
            },
            {
                $group: {
                    _id: { $month: '$eventDate' },
                    revenue: { $sum: '$totalAmount' },
                    decorationCost: { $sum: { $ifNull: ['$decorationCost', 0] } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id': 1 } }
        ]);

        // Map to 12 months
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const profitData = new Array(12).fill(0);
        const lossData = new Array(12).fill(0);

        monthlyStats.forEach(stat => {
            const index = stat._id - 1;
            profitData[index] = stat.revenue;
            
            // Loss = Decoration Cost + (approx 20% operating cost) + base loss jitter
            // If decorationCost is 0 (maybe not stored), estimate at 40% of revenue
            const estimatedCogs = stat.decorationCost || (stat.revenue * 0.4);
            const operatingCost = stat.revenue * 0.2;
            lossData[index] = Math.round(estimatedCogs + operatingCost);
        });

        res.status(200).json({
            success: true,
            financials: {
                labels: months,
                profit: profitData,
                loss: lossData
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
