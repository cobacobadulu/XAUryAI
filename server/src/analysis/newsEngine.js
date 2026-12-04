// server/src/analysis/newsEngine.js
// Logika untuk memberikan sinyal Pre-News berdasarkan data (FRED/Simulasi).

export function generateNewsSignal(events) {
  const now = new Date();
  const twentyMinutesFromNow = new Date(now.getTime() + 20 * 60 * 1000);

  // Cari event yang rilis dalam 20 menit ke depan
  const upcomingEvent = events.find((event) => {
    const eventTime = new Date(event.time);
    return eventTime > now && eventTime <= twentyMinutesFromNow;
  });

  if (!upcomingEvent) {
    return {
      status: 'WAIT',
      title: 'Tidak ada berita High Impact dalam 20 menit ke depan.',
      signal: 'NEUTRAL',
      confidence: 0,
      reasoning: [],
    };
  }

  // Ambil data Actual dan Previous (Gunakan Forecast jika Actual kosong)
  const actual = parseFloat(upcomingEvent.actual);
  const previous = parseFloat(upcomingEvent.previous);
  const forecast = parseFloat(upcomingEvent.forecast);
  
  let signal = 'NEUTRAL';
  let confidence = 50;
  const reasoning = [];

  // Logika: Kita prioritaskan Actual vs Previous, 
  // Jika Actual belum ada, gunakan Forecast vs Previous.
  const valueToCompare = !isNaN(actual) ? actual : forecast;
  const labelToCompare = !isNaN(actual) ? 'Actual' : 'Forecast';

  if (isNaN(valueToCompare) || isNaN(previous)) {
    reasoning.push('Data Actual/Forecast atau Previous tidak tersedia.');
    signal = 'WAIT';
  } else if (valueToCompare > previous) {
    // Data naik -> USD menguat -> SELL XAU
    signal = 'SELL';
    confidence = 75;
    reasoning.push(`Data ${upcomingEvent.title} naik (${labelToCompare}: ${valueToCompare} vs Previous: ${previous}).`);
    reasoning.push('Ekonomi AS kuat, USD menguat, menekan harga Emas.');
  } else if (valueToCompare < previous) {
    // Data turun -> USD melemah -> BUY XAU
    signal = 'BUY';
    confidence = 75;
    reasoning.push(`Data ${upcomingEvent.title} turun (${labelToCompare}: ${valueToCompare} vs Previous: ${previous}).`);
    reasoning.push('Ekonomi AS melemah, USD turun, mendorong harga Emas naik.');
  }

  return {
    status: signal === 'WAIT' ? 'WAIT' : 'PRE-NEWS',
    eventName: upcomingEvent.title,
    timeUntilRelease: Math.round((new Date(upcomingEvent.time) - now) / 60000),
    signal,
    confidence,
    reasoning,
  };
}
