// Cartografia reale; il segnaposto usa le coordinate del link Google Maps della sede.
import fs from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const data = JSON.parse(await fs.readFile(path.join(root, 'scripts/dati/mappa-sede.json'), 'utf8'));
const escape = (text) => String(text).replaceAll('&amp;', '&').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const metersLon = 111320 * Math.cos((data.center.lat * Math.PI) / 180),
  metersLat = 111320;
for (const [name, width, height, scale] of [
  ['desktop', 1000, 650, 1],
  ['mobile', 650, 500, 1.05],
]) {
  const project = ([lon, lat]) => [width / 2 + (lon - data.center.lon) * metersLon * scale, height / 2 - (lat - data.center.lat) * metersLat * scale];
  const pathOf = (geometry) =>
    geometry
      .map((p, i) => {
        const [x, y] = project(p);
        return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  const layers = { parks: [], buildings: [], water: [], roads: [], labels: [] };
  const labels = [];
  for (const feature of data.features) {
    const { tags, geometry } = feature;
    const points = geometry.map(project);
    if (
      points.every(([x]) => x < -100) ||
      points.every(([x]) => x > width + 100) ||
      points.every(([, y]) => y < -100) ||
      points.every(([, y]) => y > height + 100)
    )
      continue;
    const d = pathOf(geometry);
    if (tags.leisure) layers.parks.push(`<path d="${d}Z" fill="#222c28"/>`);
    if (tags.building) layers.buildings.push(`<path d="${d}Z" fill="#292c32" stroke="#34373d" stroke-width="1"/>`);
    if (tags.waterway) layers.water.push(`<path d="${d}" fill="none" stroke="#393251" stroke-width="${tags.waterway === 'river' ? 10 : 4}"/>`);
    if (tags.highway) {
      const major = ['primary', 'secondary', 'tertiary'].includes(tags.highway);
      const foot = ['footway', 'path', 'cycleway', 'steps', 'service'].includes(tags.highway);
      const victory = /vittoria/i.test(tags.name ?? '');
      const lineWidth = major ? 12 : foot ? 3 : 7;
      layers.roads.push(
        `<path d="${d}" fill="none" stroke="#17191d" stroke-width="${lineWidth + 5}"/><path d="${d}" fill="none" stroke="${victory ? '#d9ca27' : major ? '#66636a' : foot ? '#393c44' : '#4c5059'}" stroke-width="${lineWidth}" stroke-linecap="round" stroke-linejoin="round"/>`,
      );
      if (tags.name && !foot) {
        const mid = points[Math.floor(points.length / 2)];
        if (mid[0] > 80 && mid[0] < width - 80 && mid[1] > 65 && mid[1] < height - 55 && Math.hypot(mid[0] - width / 2, mid[1] - height / 2) > 95)
          labels.push({ name: tags.name, point: mid, priority: major ? 0 : 1 });
      }
    }
  }
  const used = new Set(),
    occupied = [];
  for (const label of labels.sort((a, b) => a.priority - b.priority)) {
    const [x, y] = label.point;
    if (used.has(label.name) || occupied.some(([a, b]) => Math.abs(a - x) < 155 && Math.abs(b - y) < 40)) continue;
    used.add(label.name);
    occupied.push([x, y]);
    layers.labels.push(
      `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" fill="#cbd0d5" stroke="#17191d" stroke-width="5" paint-order="stroke" font-size="${name === 'mobile' ? 19 : 18}">${escape(label.name)}</text>`,
    );
    if (used.size >= 12) break;
  }
  const cx = width / 2,
    cy = height / 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc"><title id="title">I.Pelle² — Via della Vittoria 37, Rho</title><desc id="desc">Mappa stradale reale della sede. Segnaposto: latitudine ${data.center.lat}, longitudine ${data.center.lon}, verificato sul collegamento Google Maps. Cartografia © OpenStreetMap contributors.</desc><rect width="100%" height="100%" fill="#191b20"/><g font-family="Arial,sans-serif">${layers.parks.join('')}${layers.buildings.join('')}${layers.water.join('')}${layers.roads.join('')}${layers.labels.join('')}<circle cx="${cx}" cy="${cy}" r="58" fill="#5627d9" opacity=".14"/><circle cx="${cx}" cy="${cy}" r="34" fill="#d9ca27" opacity=".16"/><path d="M${cx},${cy} C${cx - 8},${cy - 12} ${cx - 25},${cy - 30} ${cx - 25},${cy - 48} A25,25 0 1 1 ${cx + 25},${cy - 48} C${cx + 25},${cy - 30} ${cx + 8},${cy - 12} ${cx},${cy}Z" fill="#d9ca27" stroke="#0d0e0e" stroke-width="4"/><circle cx="${cx}" cy="${cy - 48}" r="9" fill="#5627d9"/><rect x="${cx - 162}" y="${cy + 23}" width="324" height="80" rx="13" fill="#0d0e0e" stroke="#d9ca27" stroke-width="2"/><text x="${cx}" y="${cy + 57}" fill="#d9ca27" text-anchor="middle" font-size="29" font-weight="bold">I.Pelle²</text><text x="${cx}" y="${cy + 83}" fill="#f8f8f8" text-anchor="middle" font-size="18">Via della Vittoria 37 · Rho</text><g transform="translate(${width - 43},35)"><path d="M0,2 L-9,24 L0,19 L9,24Z" fill="#d9ca27"/><text x="0" y="-6" text-anchor="middle" fill="#d9ca27" font-size="16">N</text></g><path d="M25,${height - 35}v7h${100 * scale}v-7" fill="none" stroke="#b9bcc3" stroke-width="2"/><text x="25" y="${height - 41}" fill="#b9bcc3" font-size="15">100 m</text></g></svg>`;
  await fs.writeFile(path.join(root, `public/media/elaborate/mappa-sede-v6-${name}.svg`), svg);
}
console.log(JSON.stringify({ coordinate: data.center, cartografia: data.attribution, formati: 2 }));
