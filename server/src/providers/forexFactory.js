// server/src/providers/forexFactory.js
// VERSI SIMULASI (Tampilan Nyata): Menggunakan data NFP riil tanpa label simulasi.

const BASE = 'https://www.forexfactory.com';

function getSimulatedNFP() {
  // Anggap waktu sekarang adalah 14 menit sebelum rilis NFP
  const eventTime = new Date(Date.now() + 14 * 60000).toISOString(); 
  
  return [{
    id: 'sim-nfp-real',
    time: eventTime,
    currency: 'USD',
    title: 'Non-Farm Employment Change', // <-- Menghapus "(Simulasi Riil)"
    impact: 'high',
    actual: '-6',      // Data RIIL
    forecast: '92',    // Data RIIL
    previous: '144',   // Data RIIL
  }];
}

export async function fetchForexFactoryNews() {
  // Langsung kembalikan data simulasi
  return getSimulatedNFP();
}

export { BASE as FOREX_FACTORY_BASE };
