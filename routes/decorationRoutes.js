const express = require('express');
const router = express.Router();
const {
    getAllDecorations,
    getPackages,
    getAddons,
    getDecoration
} = require('../controllers/decorationController');

router.get('/', getAllDecorations);
router.get('/packages', getPackages);
router.get('/addons', getAddons);
router.get('/:id', getDecoration);

module.exports = router;
