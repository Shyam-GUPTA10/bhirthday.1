const express = require('express');
const router = express.Router();
const {
    createBooking,
    getMyBookings,
    getBooking,
    updateBooking,
    cancelBooking,
    getStats
} = require('../controllers/bookingController');
const { protect } = require('../middleware/auth');

// All booking routes are protected
router.use(protect);

router.route('/')
    .get(getMyBookings)
    .post(createBooking);

router.get('/stats', getStats);

router.route('/:id')
    .get(getBooking)
    .put(updateBooking)
    .delete(cancelBooking);

module.exports = router;
