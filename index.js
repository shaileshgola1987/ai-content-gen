require('dotenv').config();
const express = require('express');
const cors = require('cors');
const aiRoutes = require('./routes/ai.routes');
const authRoutes = require('./routes/auth.routes');
const healthRoutes = require('./routes/health.routes');
const requireAuth = require('./middleware/auth.middleware');

if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is not set. Copy .env.example to .env and set it before starting the server.');
    process.exit(1);
}

const app = express();

// Trust the first hop (nginx) so req.ip and express-rate-limit read the real
// client IP from X-Forwarded-For instead of nginx's own address.
app.set('trust proxy', 1);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/generate', requireAuth, aiRoutes);

// Server Start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`AI Backend is active on port ${PORT}`);
});