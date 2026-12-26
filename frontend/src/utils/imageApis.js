// API d'images gratuites et sans clé. Seules des données publiques (cours, adresse du site) leur sont envoyées.

// QuickChart : graphique d'une matière première en PNG, prêt à partager
export const commodityChartUrl = ({ title, unit, series, source, locale }) => {
  const labels = series.map((p) => new Date(`${p.date}T12:00:00Z`).toLocaleDateString(locale, { month: 'short', year: '2-digit', ...(series.length > 24 ? { day: 'numeric', year: undefined } : {}) }));
  const config = {
    type: 'line',
    data: { labels, datasets: [{ data: series.map((p) => +p.value.toFixed(2)), borderColor: '#C24916', backgroundColor: 'rgba(194,73,22,0.12)', borderWidth: 4, pointRadius: 0, fill: true, tension: 0.25 }] },
    options: {
      layout: { padding: 28 },
      plugins: {
        legend: { display: false },
        title: { display: true, align: 'start', text: `${title} (${unit})`, color: '#1A1410', font: { size: 30 } },
        subtitle: { display: true, align: 'start', text: `PENDO · ${source}`, color: '#766659', font: { size: 16 }, padding: { bottom: 20 } },
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#766659', maxTicksLimit: 7, maxRotation: 0 } },
        y: { grid: { color: 'rgba(26,20,16,0.08)' }, ticks: { color: '#766659' } },
      },
    },
  };
  return `https://quickchart.io/chart?version=4&width=1080&height=720&devicePixelRatio=1&format=png&backgroundColor=${encodeURIComponent('#FAF3E8')}&c=${encodeURIComponent(JSON.stringify(config))}`;
};

// QR Code Crafter : QR code statique (sans suivi) aux couleurs de PENDO
export const qrCodeUrl = (value) => `https://qrcodecrafter.com/.netlify/functions/generate-qr?${new URLSearchParams({
  value, format: 'svg', size: '256', margin: '2', fgColor: '#1A1410', bgColor: '#FFF8EB', errorCorrectionLevel: 'M',
})}`;
