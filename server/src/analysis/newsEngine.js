// server/src/analysis/newsEngine.js
// Logika untuk memberikan sinyal Pre-News (20 menit sebelum rilis).

export function generateNewsSignal(events) {
  const now = new Date();
  const twentyMinutesFromNow = new Date(now.getTime() + 20 * 60 * 1000);

  // Cari event yang rilis dalam 20 menit ke depan
  const upcomingEvent = events.find((event) => {
    const eventTime = new Date(event.time);
    // Event harus di antara sekarang dan 20 menit ke depan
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

  // Jika ada event, analisis Fundamental (Forecast vs Previous)
  const forecast = parseFloat(upcomingEvent.forecast);
  const previous = parseFloat(upcomingEvent.previous);
  
  let signal = 'NEUTRAL';
  let confidence = 50;
  const reasoning = [];

  if (isNaN(forecast) || isNaN(previous)) {
    reasoning.push('Data Forecast atau Previous tidak tersedia.');
    signal = 'WAIT';
  } else if (forecast > previous) {
    // Data ekonomi AS diprediksi naik -> USD menguat -> SELL XAU
    signal = 'SELL';
    confidence = 75;
    reasoning.push(`Data ${upcomingEvent.title} diprediksi naik (Forecast: ${forecast} vs Previous: ${previous}).`);
    reasoning.push('Ekonomi AS kuat, USD menguat, menekan harga Emas.');
  } else if (forecast < previous) {
    // Data ekonomi AS diprediksi turun -> USD melemah -> BUY XAU
    signal = 'BUY';
    confidence = 75;
    reasoning.push(`Data ${upcomingEvent.title} diprediksi turun (Forecast: ${forecast} vs Previous: ${previous}).`);
    reasoning.push('Ekonomi AS melemah, USD turun, mendorong harga Emas naik.');
  }

  return {
    status: signal === 'WAIT' ? 'WAIT' : 'PRE-NEWS',
    eventName: upcomingEvent.title,
    timeUntilRelease: Math.round((new Date(upcomingEvent.time) - now) / 60000), // sisa menit
    signal,
    confidence,
    reasoning,
  };
}
