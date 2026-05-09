/**
 * Market Data Route - Proxies IME supply/auction data
 * Original API: https://ime.co.ir/subsystems/ime/auction/auction.ashx
 */
const express = require('express');
const axios = require('axios');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * GET /api/market-data?date=YYYY/MM/DD
 * Fetches supply/auction data from IME for the given Jalali date.
 * Returns the raw API response.
 */
router.get('/', async (req, res) => {
    const { date } = req.query;

    if (!date) {
        return res.status(400).json({ error: 'Missing required query parameter: date (format: YYYY/MM/DD)' });
    }

    const url = `https://ime.co.ir/subsystems/ime/auction/auction.ashx?fr=false&f=${date}&t=${date}&m=1&c=0&s=0&p=0&lang=8&order=asc&offset=0&limit=1000`;

    try {
        logger.info(`Proxying market data request for date: ${date}`);
        const response = await axios.get(url, { timeout: 60000 });

        res.json({
            success: true,
            date,
            data: response.data
        });
    } catch (error) {
        logger.error(`Failed to fetch market data: ${error.message}`);
        res.status(502).json({
            success: false,
            error: 'Failed to fetch data from IME API',
            details: error.message
        });
    }
});

module.exports = router;
