// Small SVG charts, drawn by hand: a donut for shares and bars for plan vs actual.
// No library, no images — just paths and rectangles.

export function donut(slices, size = 190) {
  const radius = 80;
  const center = size / 2;
  const total = slices.reduce((sum, s) => sum + s.value, 0) || 1;
  let angle = -Math.PI / 2;
  const paths = slices.map((s) => {
    const start = angle;
    const sweep = (s.value / total) * Math.PI * 2;
    angle += sweep;
    const end = angle;
    const large = sweep > Math.PI ? 1 : 0;
    const x1 = center + radius * Math.cos(start);
    const y1 = center + radius * Math.sin(start);
    const x2 = center + radius * Math.cos(end);
    const y2 = center + radius * Math.sin(end);
    if (sweep >= Math.PI * 2 - 0.001) {
      return `<circle cx="${center}" cy="${center}" r="${radius}" fill="none" stroke="${s.color}" stroke-width="34" />`;
    }
    return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${radius} ${radius} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${s.color}" stroke-width="34" />`;
  });
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Diagram lingkaran pembagian anggaran">${paths.join('')}<circle cx="${center}" cy="${center}" r="58" fill="#fffdf8" /></svg>`;
}

export function compareBars(rows, maxValue) {
  // rows: [{label, plan, spent, color}] — plan as outline bar, spent as filled bar.
  return rows.map((row) => {
    const planW = Math.max(0, Math.min(100, (row.plan / maxValue) * 100));
    const spentW = Math.max(0, Math.min(100, (row.spent / maxValue) * 100));
    const over = row.spent > row.plan;
    return `<div class="bar-row">
      <div class="bar-head"><span>${row.label}</span><span>Rencana ${row.planText} &middot; Terpakai ${row.spentText}</span></div>
      <div class="bar-track" title="Rencana ${row.planText}, terpakai ${row.spentText}">
        <div class="bar-fill" style="width:${spentW}%;background:${row.color}"></div>
        <div class="bar-target" style="left:${planW}%"></div>
      </div>
      <div class="bar-note">${over ? 'Melebihi rencana ' + row.overText : 'Masih dalam rencana'}</div>
    </div>`;
  }).join('');
}
