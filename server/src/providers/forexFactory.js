// server/src/providers/forexFactory.js
// VERSI SIMULASI: Memaksa sistem menggunakan data NFP riil untuk pengujian.

const BASE = 'https://www.forexfactory.com';

function getSimulatedEvents() {
  // Anggap waktu sekarang adalah 14 menit sebelum rilis NFP
  const eventTime = new Date(Date.now() + 14 * 60000).toISOString(); 
  
  return [{
    id: 'sim-nfp-real',
    time: eventTime,
    currency: 'USD',
    title: 'Non-Farm Employment Change',
    impact: 'high',
    actual: '-6',      // Data RIIL
    forecast: '92',    // Data RIIL
    previous: '144',   // Data RIIL
  }];
}

export async function fetchForexFactoryNews() {
  // Kembalikan data simulasi
  return getSimulatedEvents();
}

export { BASE as FOREX_FACTORY_BASE };
