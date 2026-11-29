// The showcase's numbers, from the example with Plotlay's own probe (core/probe.js), the same as the app and connector:
// Greater Adelaide's median from the bands against the ABS's published one, then circles of 800 m every 400 m across
// the city: the highest and lowest medians with at least 1,500 households, each named by the suburb under its centre.
//   node scripts/analyse.mjs <plotlay repo> <build dir>   -> tables/circles.csv and console
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const [PL, B] = process.argv.slice(2);
const imp = (f) => import(pathToFileURL(path.join(PL, f)).href);
const A = await imp('src/core/agent.js'), T = await imp('src/core/tables.js'), D = await imp('src/core/datalayers.js'), S = await imp('src/core/datastyle.js'), K = await imp('src/core/datacols.js'), J = await imp('src/core/datajoin.js'), PR = await imp('src/core/probe.js');
const dir = path.join(PL, 'templates/adelaide-income-nearby');
const j = JSON.parse(fs.readFileSync(path.join(dir, 'project.json'), 'utf8')), p = j.project;
const dl = p.dataLayers[0], ds = dl.datasets[0];
const table = J.unpackTable(fs.readFileSync(path.join(dir, j.blobs[ds.blob]), 'utf8'));
const t = T.sourceTable(p, `layer:${dl.id}`, { datasets: { [ds.id]: table } }, {}, { datalayers: D, datastyle: S, datacols: K, datajoin: J });
const spec = dl.probe;
const ix = PR.buildProbe(PR.probeItems(p, t, { columns: PR.specColumns(spec) }));
const f = A.frameOf(p);
const sal = JSON.parse(fs.readFileSync(path.join(B, 'raw/sal_greater_adelaide.json'), 'utf8')).features;
const inRing = (x, y, ring) => { let c = false; for (let i = 0, k = ring.length - 1; i < ring.length; k = i++) { const [xi, yi] = ring[i], [xk, yk] = ring[k]; if ((yi > y) !== (yk > y) && x < ((xk - xi) * (y - yi)) / (yk - yi) + xi) c = !c; } return c; };
const suburbOf = (lat, lng) => { for (const ft of sal) { const polys = ft.geometry.type === 'Polygon' ? [ft.geometry.coordinates] : ft.geometry.coordinates; for (const pg of polys) if (inRing(lng, lat, pg[0]) && !pg.slice(1).some((h) => inRing(lng, lat, h))) return ft.properties.name; } return null; };
const all = PR.probeArea(ix, [0, 0], 800, spec).all;
console.log('Greater Adelaide: households in bands', Math.round(all.weight), 'median', all.median, 'areas', all.areas);
const out = [];
const [x0, y0, x1, y1] = [Math.min(...Array.from({ length: ix.n }, (_, i) => ix.box[4 * i])), Math.min(...Array.from({ length: ix.n }, (_, i) => ix.box[4 * i + 1])), Math.max(...Array.from({ length: ix.n }, (_, i) => ix.box[4 * i + 2])), Math.max(...Array.from({ length: ix.n }, (_, i) => ix.box[4 * i + 3]))];
const t0 = performance.now(); let n = 0;
for (let y = y0; y <= y1; y += 400) for (let x = x0; x <= x1; x += 400) {
    const r = PR.probeArea(ix, [x, y], 800, spec, { reference: false }); n++;
    if (r.weight < +(process.env.MINHH || 1500) || !r.median) continue;
    const [lat, lng] = f.fromM([x, y]);
    out.push({ lat: +lat.toFixed(5), lng: +lng.toFixed(5), households: Math.round(r.weight), median: Math.round(r.median.value), open: r.median.open || '', top: +(r.bands[6].share * 100).toFixed(1), low: +(r.bands[0].share * 100).toFixed(1) });
}
console.log('circles', n, 'kept', out.length, 'in', (performance.now() - t0).toFixed(0), 'ms', ((performance.now() - t0) / n).toFixed(3), 'ms each');
out.sort((a, b) => b.median - a.median);
for (const r of out.slice(0, 12)) r.suburb = suburbOf(r.lat, r.lng);
for (const r of out.slice(-12)) r.suburb = suburbOf(r.lat, r.lng);
console.log('HIGHEST'); for (const r of out.slice(0, 12)) console.log(JSON.stringify(r));
console.log('LOWEST'); for (const r of out.slice(-12)) console.log(JSON.stringify(r));
fs.writeFileSync(path.join(B, 'tables/circles.csv'), ['lat,lng,households,median,open,top_band_pct,under_500_pct', ...out.map((r) => [r.lat, r.lng, r.households, r.median, r.open, r.top, r.low].join(','))].join('\n'));

// the places the page and video name, each at 800 m (and Elizabeth Grove at 2 km), into numbers.json
const NP = path.join(B, 'numbers.json'), NJ = JSON.parse(fs.readFileSync(NP, 'utf8'));
const PL_ = [['unley', 'Unley Park', -34.96088, 138.60201], ['elizabeth', 'Elizabeth Grove', -34.73733, 138.66768], ['city', 'Adelaide city centre', -34.92482, 138.59764]];
const pct = (v) => +(v * 100).toFixed(1);
const probe = (lat, lng, r) => { const q = PR.probeArea(ix, f.toM([lat, lng]), r, spec); return { radius_m: r, households: Math.round(q.weight), median: Math.round(q.median.value), areas: q.areas, cut: q.cut, top_pct: pct(q.bands[6].share), under_500_pct: pct(q.bands[0].share), bands: q.bands.map((b) => ({ label: b.label, pct: pct(b.share), all_pct: pct(b.all_share) })), ms: +q.ms.toFixed(3) }; };
NJ.places = PL_.map(([key, name, lat, lng]) => ({ key, name, lat, lng, ...probe(lat, lng, 800) }));
NJ.elizabeth_2km = probe(-34.73733, 138.66768, 2000);
NJ.all = { households_in_bands: Math.round(all.weight), median: Math.round(all.median.value), areas: all.areas, sa1_total_households: 536156, abs_published_median: 1548, top_pct: pct(PR.probeArea(ix, [0, 0], 800, spec).bands[6].all_share), under_500_pct: pct(PR.probeArea(ix, [0, 0], 800, spec).bands[0].all_share) };
NJ.ratio = +(NJ.places[0].median / NJ.places[1].median).toFixed(1);
NJ.speed = { circles: n, each_ms: +((performance.now() - t0) / n).toFixed(3) };
fs.writeFileSync(NP, JSON.stringify(NJ, null, 1)); console.log('numbers', JSON.stringify({ places: NJ.places.map((q) => [q.name, q.median, q.households, q.top_pct, q.under_500_pct]), e2: [NJ.elizabeth_2km.median, NJ.elizabeth_2km.households], all: NJ.all, ratio: NJ.ratio }));
