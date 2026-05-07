const logger = require('../utils/logger');

/**
 * API Key authentication middleware.
 * Expects the key in the 'x-api-key' header.
 */
const apiKeyAuth = (req, res, next) => {
    const apiKey = req.headers['x-api-key'];
    const validKey = process.env.API_KEY;

    if (!validKey) {
        logger.warn('API_KEY not configured in environment variables');
        return res.status(500).json({ error: 'Server misconfigured: API_KEY not set' });
    }

    if (!apiKey || apiKey !== validKey) {
        logger.warn(`Unauthorized request from ${req.ip} to ${req.path}`);
        return res.status(401).json({ error: 'Unauthorized: Invalid or missing API key' });
    }

    next();
};

module.exports = { apiKeyAuth };
