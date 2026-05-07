/**
 * Market Info Route - Proxies IME market status information
 * Original API: https://dataapi.ime.co.ir/api/spotmarketdata/GetMarketsInfo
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
 * GET /api/market-info
 * Fetches market status info (start/end times) from IME.
 * Returns the raw API response (array of market objects).
 */
router.get('/', async (req, res) => {
    const url = 'https://dataapi.ime.co.ir/api/spotmarketdata/GetMarketsInfo';

    try {
        logger.info('Proxying market info request');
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
        logger.error(`Failed to fetch market info: ${error.message}`);
        res.status(502).json({
            success: false,
            error: 'Failed to fetch market info from IME API',
            details: error.message
        });
    }
});

module.exports = router;
