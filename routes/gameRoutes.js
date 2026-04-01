const express = require('express');
const router = express.Router();
const gameController = require('../controllers/gameController');

// Ensure a json body parser applies to this router
router.use(express.json());

// Main Multiplayer Interaction Endpoints
router.post('/join', gameController.joinRoom);
router.post('/sync/:roomId', gameController.syncGameState);
router.get('/state/:roomId', gameController.getRoomState);

module.exports = router;
