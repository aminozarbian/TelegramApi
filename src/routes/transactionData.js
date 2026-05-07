/**
 * Transaction Data Route - Proxies IME transaction statistics
 * Original API: https://ime.co.ir/subsystems/ime/services/home/imedata.asmx/GetAmareMoamelatList
 *
 * Matches Laravel ImeStatisticsOfPhysicalTransactionsGetDataCommand:
 * - Two requests: Cat=1 (صنعتی) and Cat=97 (اسفنجی)
 * - Merge both responses into one array in data.d
 */
const express = require('express');
const axios = require('axios');
const logger = require('../utils/logger');

const router = express.Router();

const IME_URL = 'https://ime.co.ir/subsystems/ime/services/home/imedata.asmx/GetAmareMoamelatList';
const AXIOS_OPTIONS = {
    headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'Accept': 'application/json'
    },
    timeout: 60000
};

function parseResponseD(responseData) {
    if (!responseData || responseData.d == null) return [];
    const d = responseData.d;
    if (Array.isArray(d)) return d;
    if (typeof d === 'string') {
        try {
            const parsed = JSON.parse(d);
            return Array.isArray(parsed) ? parsed : [];
        } catch (_) {
            return [];
        }
    }
    return [];
}

/**
 * GET /api/transaction-data?date=YYYY/MM/DD
 * Date format: Jalali Y/m/d (e.g. 1403/10/26), same as Laravel Jalalian::format('Y/m/d')
 * Fetches from IME with Cat=1 and Cat=97, merges into one array (same as Laravel).
 */
router.get('/', async (req, res) => {
    const { date } = req.query;

    if (!date) {
        return res.status(400).json({ error: 'Missing required query parameter: date (format: YYYY/MM/DD)' });
    }

    const basePayload = {
        Language: 8,
        fari: false,
        GregorianFromDate: date,
        GregorianToDate: date,
        MainCat: 1,
        SubCat: 0,
        Producer: 0,
    };

    try {
        const [response1, response2] = await Promise.all([
            axios.post(IME_URL, { ...basePayload, Cat: 1 }, AXIOS_OPTIONS),
            axios.post(IME_URL, { ...basePayload, Cat: 97 }, AXIOS_OPTIONS)
        ]);

        const items1 = parseResponseD(response1.data);
        const items2 = parseResponseD(response2.data);
        const merged = [...items1, ...items2];

        res.json({
            success: true,
            date,
            data: {
                d: JSON.stringify(merged)
            }
        });
    } catch (error) {
        logger.error(`Failed to fetch transaction data: ${error.message}`);
        res.status(502).json({
            success: false,
            error: 'Failed to fetch transaction data from IME API',
            details: error.message
        });
    }
});

module.exports = router;
