const GameRoom = require('../models/GameRoom');

exports.joinRoom = async (req, res) => {
    try {
        const { roomId, username, playerId } = req.body;
        if (!roomId || !playerId) {
            return res.status(400).json({ success: false, error: "Missing required fields" });
        }
        
        const normalizedRoomId = String(roomId).toUpperCase().trim();
        let room = await GameRoom.findOne({ roomId: normalizedRoomId });
        
        if (!room) {
            room = new GameRoom({
                roomId: normalizedRoomId,
                hostId: playerId,
                players: [{ id: playerId, name: username || 'Anonymous' }]
            });
            await room.save();
        } else {
            const existingPlayer = room.players.find(p => p.name === username);
            if (existingPlayer) {
                existingPlayer.id = playerId;
            } else {
                room.players.push({ id: playerId, name: username || 'Anonymous' });
            }
            // Mongoose needs markModified when updating objects inside arrays or mixed types
            room.markModified('players');
            await room.save();
        }
        
        res.json({ success: true, room });
    } catch (err) {
        console.error('Error joining room:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.syncGameState = async (req, res) => {
    try {
        const { roomId } = req.params;
        const { state, senderId } = req.body;
        
        if (!roomId || !state || !senderId) {
             return res.status(400).json({ success: false, error: "Missing required fields" });
        }

        const normalizedRoomId = String(roomId).toUpperCase().trim();
        let room = await GameRoom.findOne({ roomId: normalizedRoomId });
        
        if (!room) return res.status(404).json({ success: false, error: "Room not found" });
        
        if (state.type === 'start') {
            room.gameState = state;
            // Update players if the host initialized them
            if (state.players && Array.isArray(state.players)) {
               room.players = state.players.map(p => ({ id: p.id, name: p.name }));
               room.markModified('players');
            }
        } else {
            // It's a flip or next-turn event
            if (!room.gameState) room.gameState = {};
            if (state.type === 'next-turn') {
                room.gameState.currentPlayer = state.currentPlayerIndex;
            }
        }

        // Always store latest event so clients can pull it
        if (!room.gameState) room.gameState = {};
        room.gameState.lastAction = state;
        room.gameState.senderId = senderId;
        room.gameState.eventTimestamp = Date.now();
        
        room.markModified('gameState');
        await room.save();
        
        res.json({ success: true, room });
    } catch (err) {
        console.error('Error syncing game state:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getRoomState = async (req, res) => {
    try {
        const { roomId } = req.params;
        const normalizedRoomId = String(roomId).toUpperCase().trim();
        const room = await GameRoom.findOne({ roomId: normalizedRoomId });
        
        if (!room) return res.status(404).json({ success: false, error: "Room not found" });
        res.json({ success: true, room });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
