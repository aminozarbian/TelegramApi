/**
 * Live Trades Route - Proxies IME spot market trade data
 * Original API: https://dataapi.ime.co.ir/api/spotmarketdata/GetTradesWithId/1
 */
const express = require('express');
const axios = require('axios');
const https = require('https');
const logger = require('../utils/logger');

const router = express.Router();

// Custom HTTPS agent to handle IME's TLS
const httpsAgent = new https.Agent({
    rejectUnauthorized: false,
    keepAlive: true,
});

/**
 * GET /api/live-trades
 * Fetches real-time spot market trade data from IME.
 * Returns the raw API response (array of trade objects).
 */
router.get('/', async (req, res) => {
    const url = 'https://dataapi.ime.co.ir/api/spotmarketdata/GetTradesWithId/23';

    try {
        logger.info('Proxying live trades request');
        const response = await axios.get(url, {
            headers: {
                'Accept': 'application/json',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            },
            httpsAgent,
            timeout: 60000,
        });

        res.json({
            success: true,
            data: response.data
        });
    } catch (error) {
        logger.error(`Failed to fetch live trades: ${error.message}`);
        res.status(502).json({
            success: false,
            error: 'Failed to fetch live trades from IME API',
            details: error.message
        });
    }
});

module.exports = router;
