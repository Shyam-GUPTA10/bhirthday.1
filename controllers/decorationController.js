const Decoration = require('../models/Decoration');

// @route GET /api/decorations
exports.getAllDecorations = async (req, res) => {
    try {
        const { category, packageTier } = req.query;
        let filter = { isActive: true };

        if (category) filter.category = category;
        if (packageTier) filter.packageTier = packageTier;

        const decorations = await Decoration.find(filter).sort('category name');

        res.status(200).json({
            success: true,
            count: decorations.length,
            decorations
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch decorations'
        });
    }
};

// @route GET /api/decorations/packages
exports.getPackages = async (req, res) => {
    try {
        const packages = {
            basic: {
                name: 'Basic Package',
                price: 1000,
                description: 'Simple & sweet celebration setup',
                features: [
                    'Colorful balloon bouquet (20 balloons)',
                    'Happy Birthday banner',
                    'Basic table setup',
                    'Party caps & whistles'
                ],
                color: '#4ecdc4',
                icon: '🎈'
            },
            silver: {
                name: 'Silver Package',
                price: 2500,
                description: 'Elegant celebration with premium touches',
                features: [
                    'Everything in Basic',
                    'Balloon arch (50 balloons)',
                    'Premium themed banners',
                    'Table centerpieces',
                    'Photo props',
                    'Themed tablecloths & napkins'
                ],
                color: '#a8a8a8',
                icon: '✨'
            },
            gold: {
                name: 'Gold Package',
                price: 5000,
                description: 'Grand celebration with luxury decorations',
                features: [
                    'Everything in Silver',
                    'LED string lights',
                    'Photo booth setup',
                    'Flower arrangements',
                    'Premium backdrop',
                    'Golden balloon garland',
                    'Custom cake topper'
                ],
                color: '#ffd700',
                icon: '🌟'
            },
            platinum: {
                name: 'Platinum Package',
                price: 10000,
                description: 'Ultimate luxury birthday experience',
                features: [
                    'Everything in Gold',
                    'Full stage decoration',
                    'Custom theme design',
                    'Professional lighting setup',
                    'Fog machine effects',
                    'Live flower wall',
                    'Welcome board with portrait',
                    'Premium photo & video zone',
                    'Luxury table settings'
                ],
                color: '#e5e4e2',
                icon: '👑'
            }
        };

        res.status(200).json({
            success: true,
            packages
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch packages'
        });
    }
};

// @route GET /api/decorations/addons
exports.getAddons = async (req, res) => {
    try {
        const addons = await Decoration.find({
            packageTier: 'addon',
            isActive: true
        }).sort('category name');

        res.status(200).json({
            success: true,
            count: addons.length,
            addons
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch addons'
        });
    }
};

// @route GET /api/decorations/:id
exports.getDecoration = async (req, res) => {
    try {
        const decoration = await Decoration.findById(req.params.id);

        if (!decoration) {
            return res.status(404).json({
                success: false,
                message: 'Decoration not found'
            });
        }

        res.status(200).json({
            success: true,
            decoration
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch decoration'
        });
    }
};
