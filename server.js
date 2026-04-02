require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const connectDB = require('./config/db');

// Import routes
const authRoutes = require('./routes/authRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const decorationRoutes = require('./routes/decorationRoutes');
const aiRoutes = require('./routes/aiRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Middleware to ensure DB connection (critical for Vercel serverless)
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error('Database connection failed:', error);
        res.status(500).json({ success: false, message: 'Database connection failed' });
    }
});

app.use(cors({
    origin: process.env.ALLOWED_ORIGIN || true,
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Static files — served by Vercel CDN in production, Express in dev
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/decorations', decorationRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);

// Serve frontend pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

app.get('/verify-otp', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'verify-otp.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/decorations', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'decorations.html'));
});

app.get('/booking', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'booking.html'));
});

app.get('/game', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'game.html'));
});

app.get('/game/subway', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'subway.html'));
});

app.get('/game/candy', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'candy.html'));
});

app.get('/game/balloon-pop', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'balloon-pop.html'));
});

app.get('/game/trivia', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'trivia.html'));
});

app.get('/game/memory', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'memory.html'));
});

app.get('/game/cake-catcher', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'cake-catcher.html'));
});

app.get('/game/memory-mp', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'memory-mp.html'));
});

app.get('/game/pinball', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'pinball.html'));
});

app.get('/game/candle-countdown', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'candle-countdown.html'));
});

app.get('/game/gift-stack', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'gift-stack.html'));
});

app.get('/game/world-trivia', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'world-trivia.html'));
});

app.get('/game/confetti-cannon', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'confetti-cannon.html'));
});

app.get('/game/cake-slice', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'cake-slice.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// 404 handler — SPA fallback
app.use((req, res) => {
    res.status(404).sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Something went wrong!'
    });
});

// Only start HTTP server when running locally (not on Vercel)
if (process.env.NODE_ENV !== 'production' || process.env.VERCEL !== '1') {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`\n🎂 Birthday Planner Server running on http://0.0.0.0:${PORT}`);
        console.log(`📋 Environment: ${process.env.NODE_ENV || 'development'}\n`);
    });
}

// Export for Vercel serverless
module.exports = app;
