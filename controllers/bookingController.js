const Booking = require('../models/Booking');
const Decoration = require('../models/Decoration');

// @route POST /api/bookings
exports.createBooking = async (req, res) => {
    try {
        const {
            birthdayPerson,
            eventDate,
            eventTime,
            venue,
            venueAddress,
            installationAddress,
            guestCount,
            packageType,
            selectedDecorations,
            customRequirements,
            theme,
            cakeType,
            specialNotes
        } = req.body;

        // Calculate decoration cost
        let decorationCost = 0;
        if (selectedDecorations && selectedDecorations.length > 0) {
            for (const item of selectedDecorations) {
                const decoration = await Decoration.findById(item.decoration);
                if (decoration) {
                    decorationCost += decoration.price * (item.quantity || 1);
                }
            }
        }

        const booking = new Booking({
            user: req.user._id,
            birthdayPerson,
            eventDate,
            eventTime,
            venue,
            venueAddress,
            installationAddress,
            guestCount,
            packageType,
            selectedDecorations,
            customRequirements,
            decorationCost,
            theme,
            cakeType,
            specialNotes,
            installerCount: req.body.installerCount || 1
        });

        await booking.save();

        res.status(201).json({
            success: true,
            message: 'Booking created successfully!',
            booking
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to create booking'
        });
    }
};

// @route GET /api/bookings
exports.getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user._id })
            .populate('selectedDecorations.decoration')
            .sort('-createdAt');

        res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch bookings'
        });
    }
};

// @route GET /api/bookings/:id
exports.getBooking = async (req, res) => {
    try {
        let query = { _id: req.params.id };

        // If not admin, restrict to own bookings
        const isAdmin = req.user.role === 'admin' || req.user.email === 'vu1f2425010@pvppcoe.ac.in';
        if (!isAdmin) {
            query.user = req.user._id;
        }

        const booking = await Booking.findOne(query).populate('selectedDecorations.decoration');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        res.status(200).json({
            success: true,
            booking
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch booking'
        });
    }
};

// @route PUT /api/bookings/:id
exports.updateBooking = async (req, res) => {
    try {
        let query = { _id: req.params.id };

        // If not admin, restrict to own bookings
        const isAdmin = req.user.role === 'admin' || req.user.email === 'vu1f2425010@pvppcoe.ac.in';
        if (!isAdmin) {
            query.user = req.user._id;
        }

        let booking = await Booking.findOne(query);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        if (!isAdmin && (booking.status === 'completed' || booking.status === 'cancelled')) {
            return res.status(400).json({
                success: false,
                message: 'Cannot update a completed or cancelled booking'
            });
        }

        // Recalculate decoration cost if decorations changed
        if (req.body.selectedDecorations) {
            let decorationCost = 0;
            for (const item of req.body.selectedDecorations) {
                const decoration = await Decoration.findById(item.decoration);
                if (decoration) {
                    decorationCost += decoration.price * (item.quantity || 1);
                }
            }
            req.body.decorationCost = decorationCost;
        }

        const allowedUpdates = [
            'birthdayPerson', 'eventDate', 'eventTime', 'venue', 'venueAddress', 'installationAddress',
            'guestCount', 'packageType', 'selectedDecorations', 'customRequirements',
            'decorationCost', 'theme', 'cakeType', 'specialNotes', 'installerCount'
        ];

        allowedUpdates.forEach(field => {
            if (req.body[field] !== undefined) {
                booking[field] = req.body[field];
            }
        });

        await booking.save();

        res.status(200).json({
            success: true,
            message: 'Booking updated successfully!',
            booking
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to update booking'
        });
    }
};

// @route DELETE /api/bookings/:id
exports.cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        if (booking.status === 'completed') {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete a completed booking'
            });
        }

        // Permanently delete the booking
        await Booking.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        res.status(200).json({
            success: true,
            message: 'Booking deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete booking'
        });
    }
};

// @route GET /api/bookings/stats
exports.getStats = async (req, res) => {
    try {
        const totalBookings = await Booking.countDocuments({ user: req.user._id });
        const activeBookings = await Booking.countDocuments({
            user: req.user._id,
            status: { $in: ['pending', 'confirmed', 'in-progress'] }
        });
        const completedBookings = await Booking.countDocuments({
            user: req.user._id,
            status: 'completed'
        });
        const totalSpent = await Booking.aggregate([
            { $match: { user: req.user._id, status: { $ne: 'cancelled' } } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);

        res.status(200).json({
            success: true,
            stats: {
                totalBookings,
                activeBookings,
                completedBookings,
                totalSpent: totalSpent[0]?.total || 0
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch stats'
        });
    }
};
