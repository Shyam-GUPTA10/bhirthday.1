const mongoose = require('mongoose');

const gameRoomSchema = new mongoose.Schema({
    roomId: { type: String, required: true, unique: true },
    hostId: { type: String },
    players: { type: Array, default: [] }, 
    gameState: { type: Object, default: null }, 
    lastUpdatedAt: { type: Date, default: Date.now, expires: 86400 } // Auto-delete documents after 24h
});

module.exports = mongoose.model('GameRoom', gameRoomSchema);
