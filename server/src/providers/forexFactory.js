// server/src/providers/forexFactory.js
// VERSI SIMULASI: Memaksa sistem menggunakan data NFP riil untuk pengujian.
// Kode scraping asli dihapus sementara agar tidak memicu error.

const BASE = 'https://www.forexfactory.com';

function getSimulatedNFP() {
  // Anggap waktu sekarang adalah 20 menit sebelum rilis NFP
  const eventTime = new Date(Date.now() + 20 * 60000).toISOString(); 
  
  return [{
    id: 'sim-nfp-real',
    time: eventTime,
    currency: 'USD',
    title: 'Non-Farm Employment Change (Simulasi Riil)',
    impact: 'high',
    actual: '-6',      // Data RIIL dari gambar: -6K
    forecast: '92',    // Data RIIL dari gambar: 92K
    previous: '144',   // Data RIIL dari gambar: 144K
  }];
}

export async function fetchForexFactoryNews() {
  // LANGSUNG kembalikan data simulasi tanpa mencoba scraping
  console.log('[provider] Menggunakan data NFP Simulasi');
  return getSimulatedNFP();
}

export { BASE as FOREX_FACTORY_BASE };
