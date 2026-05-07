require('dotenv').config();
const express = require('express');
const cors = require('cors');
const logger = require('./utils/logger');
const { apiKeyAuth } = require('./middleware/auth');

// Route imports
const marketDataRoutes = require('./routes/marketData');
const transactionDataRoutes = require('./routes/transactionData');
const liveTradesRoutes = require('./routes/liveTrades');
const marketInfoRoutes = require('./routes/marketInfo');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// API key authentication for all /api routes
app.use('/api', apiKeyAuth);

// Routes
app.use('/api/market-data', marketDataRoutes);
app.use('/api/transaction-data', transactionDataRoutes);
app.use('/api/live-trades', liveTradesRoutes);
app.use('/api/market-info', marketInfoRoutes);

// Health check (no auth required)
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use((err, req, res, next) => {
    logger.error(`Unhandled error: ${err.message}`);
    res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
    logger.info(`API Server running on port ${PORT}`);
    logger.info('This server proxies Iranian APIs (IME) for the Telegram bot');
});

// Keep process alive
process.on('SIGTERM', () => {
    logger.info('SIGTERM received, shutting down');
    process.exit(0);
});
