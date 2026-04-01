const mongoose = require('mongoose');

const decorationSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        enum: ['balloon', 'banner', 'lighting', 'table', 'backdrop', 'photo-booth', 'stage', 'theme', 'custom', 'equipment'],
        required: true
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    image: {
        type: String,
        default: ''
    },
    isPackageItem: {
        type: Boolean,
        default: false
    },
    packageTier: {
        type: String,
        enum: ['basic', 'silver', 'gold', 'platinum', 'addon'],
        default: 'addon'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    previousWork: [{
        type: String // URL or path to the image
    }]
}, {
    timestamps: true
});

module.exports = mongoose.model('Decoration', decorationSchema);
