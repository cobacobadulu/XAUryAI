// shared/modes.js
// Mode trading: Scalping, Intraday, Swing + aturan TF & parameter TP/SL.

export const MODES = [
  {
    id: 'scalping',
    label: 'Scalping',
    description: 'Target kecil, SL ketat, cocok untuk TF kecil.',
    timeframes: ['M1', 'M5'], // <-- HANYA M1 & M5
    defaultTimeframe: 'M5',   // Default M5
    atrMultiplierSL: 1.2,
    rrTargets: [1, 2, 3],
  },
  {
    id: 'intraday',
    label: 'Intraday',
    description: 'Target menengah, ditutup dalam hari yang sama.',
    timeframes: ['M30', 'H1'],
    defaultTimeframe: 'H1',
    atrMultiplierSL: 1.5,
    rrTargets: [1, 2, 3],
  },
  {
    id: 'swing',
    label: 'Swing',
    description: 'Target besar, SL lebar, ditahan beberapa hari.',
    timeframes: ['H4', '1D'],
    defaultTimeframe: 'H4',
    atrMultiplierSL: 2.0,
    rrTargets: [1, 2, 3],
  },
];

export const DEFAULT_MODE = 'scalping'; // <-- DEFAULT MODE SCALPING

export const MODE_IDS = MODES.map((m) => m.id);

export function isValidMode(id) {
  return MODE_IDS.includes(id);
}

export function getMode(id) {
  return MODES.find((m) => m.id === id) || null;
}

export function getTimeframesForMode(modeId) {
  const mode = getMode(modeId);
  return mode ? mode.timeframes : [];
}
