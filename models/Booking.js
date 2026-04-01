const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    birthdayPerson: {
        type: String,
        required: [true, 'Birthday person name is required'],
        trim: true
    },
    eventDate: {
        type: Date,
        required: [true, 'Event date is required']
    },
    eventTime: {
        type: String,
        required: [true, 'Event time is required']
    },
    venue: {
        type: String,
        enum: ['home', 'lawn', 'banquet', 'terrace', 'custom', 'hall-a', 'hall-b', 'garden', 'rooftop'],
        required: true
    },
    venueAddress: {
        type: String,
        default: ''
    },
    installationAddress: {
        type: String,
        default: ''
    },
    guestCount: {
        type: Number,
        required: [true, 'Guest count is required'],
        min: [1, 'At least 1 guest is required'],
        max: [500, 'Maximum 500 guests allowed']
    },
    packageType: {
        type: String,
        enum: ['basic', 'silver', 'gold', 'platinum', 'custom'],
        required: true
    },
    selectedDecorations: [{
        decoration: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Decoration'
        },
        quantity: {
            type: Number,
            default: 1
        }
    }],
    customRequirements: {
        type: String,
        default: ''
    },
    // Pricing
    perPersonRate: {
        type: Number,
        default: 50
    },
    guestCost: {
        type: Number,
        default: 0
    },
    packageCost: {
        type: Number,
        default: 0
    },
    decorationCost: {
        type: Number,
        default: 0
    },
    totalAmount: {
        type: Number,
        default: 0
    },
    // Status
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled'],
        default: 'pending'
    },
    paymentStatus: {
        type: String,
        enum: ['unpaid', 'partial', 'paid', 'refunded'],
        default: 'unpaid'
    },
    theme: {
        type: String,
        default: ''
    },
    cakeType: {
        type: String,
        default: ''
    },
    specialNotes: {
        type: String,
        default: ''
    },
    // Installation Guarantee Tracking
    installationStartTime: {
        type: Date
    },
    installationEndTime: {
        type: Date
    },
    laborCost: {
        type: Number,
        default: 1500 // Base labor charge for the 30-min guarantee
    },
    isGuaranteeRefunded: {
        type: Boolean,
        default: false
    },
    installerCount: {
        type: Number,
        default: 1,
        min: 1,
        max: 5
    }
}, {
    timestamps: true
});

// Calculate costs before saving
bookingSchema.pre('save', function (next) {
    this.guestCost = this.guestCount * this.perPersonRate;
    
    // Extra installers cost (e.g., ₹500 per extra person beyond 1)
    const extraInstallerCost = (this.installerCount - 1) * 500;

    const packagePrices = {
        'basic': 1000,
        'silver': 2500,
        'gold': 5000,
        'platinum': 10000,
        'custom': 0
    };
    this.packageCost = packagePrices[this.packageType] || 0;

    // Include cartoon theme cost if a theme is selected
    const themeCost = this.theme ? 3500 : 0;

    this.totalAmount = this.guestCost + this.packageCost + this.decorationCost + themeCost + extraInstallerCost;
    next();
});

module.exports = mongoose.model('Booking', bookingSchema);
