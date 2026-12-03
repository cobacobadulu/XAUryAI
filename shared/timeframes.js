// shared/timeframes.js
// Daftar timeframe yang dipakai XAUryAI (client & server).

export const TIMEFRAMES = [
  { id: 'M1',  label: 'M1',  minutes: 1,    group: 'scalping'  }, // <-- TAMBAHAN M1
  { id: 'M5',  label: 'M5',  minutes: 5,    group: 'scalping'  },
  { id: 'M15', label: 'M15', minutes: 15,   group: 'scalping'  },
  { id: 'M30', label: 'M30', minutes: 30,   group: 'intraday'  },
  { id: 'H1',  label: 'H1',  minutes: 60,   group: 'intraday'  },
  { id: 'H4',  label: 'H4',  minutes: 240,  group: 'swing'     },
  { id: '1D',  label: '1D',  minutes: 1440, group: 'swing'     },
];

export const DEFAULT_TIMEFRAME = 'M5'; // Ubah default ke M5 agar lebih aman

export const TIMEFRAME_IDS = TIMEFRAMES.map((tf) => tf.id);

export function isValidTimeframe(id) {
  return TIMEFRAME_IDS.includes(id);
}

export function getTimeframe(id) {
  return TIMEFRAMES.find((tf) => tf.id === id) || null;
}
