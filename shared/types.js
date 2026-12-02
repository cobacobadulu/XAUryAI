// shared/types.js
// Bentuk data (shape) yang dipakai client & server untuk konsistensi.

/**
 * @typedef {'BUY' | 'SELL' | 'NEUTRAL'} SignalDirection
 * @typedef {'M5' | 'M15' | 'M30' | 'H1' | 'H4' | '1D'} TimeframeId
 * @typedef {'scalping' | 'intraday' | 'swing'} ModeId
 */

/**
 * Harga realtime XAUUSD.
 * @typedef {Object} MarketPrice
 * @property {string} pair          - Contoh: 'XAUUSD'
 * @property {number} price         - Harga sekarang
 * @property {number} change        - Perubahan absolut
 * @property {number} changePercent - Perubahan persen
 * @property {number} bid
 * @property {number} ask
 * @property {number} timestamp     - Unix ms
 */

/**
 * Satu level harga (SL / TP).
 * @typedef {Object} PriceLevel
 * @property {string} label   - 'SL' | 'TP1' | 'TP2' | 'TP3'
 * @property {number} price
 * @property {number} distance - Jarak dari entry
 */

/**
 * Sinyal hasil AI Analysis.
 * @typedef {Object} Signal
 * @property {SignalDirection} direction
 * @property {TimeframeId} timeframe
 * @property {ModeId} mode
 * @property {number} entry
 * @property {number} confidence   - 0..100
 * @property {PriceLevel[]} levels - SL, TP1, TP2, TP3
 * @property {RiskReward[]} riskReward
 * @property {string} reason       - Alasan singkat sinyal
 * @property {number} timestamp
 */

/**
 * Opsi Risk:Reward.
 * @typedef {Object} RiskReward
 * @property {string} ratio      - '1:1' | '1:2' | '1:3'
 * @property {number} reward     - Jarak TP (dalam harga)
 * @property {number} risk       - Jarak SL (dalam harga)
 * @property {boolean} recommended
 */

/**
 * Event kalender ekonomi dari ForexFactory.
 * @typedef {Object} NewsEvent
 * @property {string} id
 * @property {string} time        - ISO string
 * @property {string} currency    - 'USD', 'EUR', dst
 * @property {string} title
 * @property {'high' | 'medium' | 'low'} impact
 * @property {string} actual
 * @property {string} forecast
 * @property {string} previous
 */

/**
 * Respons standar API.
 * @typedef {Object} ApiResponse
 * @property {boolean} success
 * @property {*} data
 * @property {string} [error]
 * @property {number} timestamp
 */

export const SIGNAL_DIRECTIONS = ['BUY', 'SELL', 'NEUTRAL'];
export const IMPACT_LEVELS = ['high', 'medium', 'low'];

export const PAIR = 'XAUUSD';
