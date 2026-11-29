// The Adelaide household income showcase's in-app example (templates/adelaide-income-nearby), built with Plotlay's own
// engine: Greater Adelaide's 3,219 SA1s (ABS ASGS Edition 3 from the built-in boundaries) with the 2021 Census weekly
// household income bands (G33, households by total household income) and each SA1's own median (G02) linked by SA1
// code, coloured by the median, and the Within a radius probe kept on the layer (core/probe.js setProbe): seven bands
// to show, the sixteen Census bands for the median, 800 m, and a pinned place to open on.
//   node scripts/make_project.mjs <plotlay repo> <build dir>        (after fetch_areas.mjs and analyse.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const [PL, B] = process.argv.slice(2);
const imp = (f) => import(pathToFileURL(path.join(PL, f)).href);
const A = await imp('src/core/agent.js'), D = await imp('src/core/datalayers.js'), J = await imp('src/core/datajoin.js'), S = await imp('src/core/datastyle.js'), V = await imp('src/core/views.js'), BD = await imp('src/core/boundaries.js'), PR = await imp('src/core/probe.js');
const SPEC = JSON.parse(fs.readFileSync(path.join(B, 'scripts/spec.json'), 'utf8'));
const N = fs.existsSync(path.join(B, 'numbers.json')) ? JSON.parse(fs.readFileSync(path.join(B, 'numbers.json'), 'utf8')) : {};
const csv = (f) => { const [h, ...rs] = fs.readFileSync(path.join(B, f), 'utf8').trim().split(/\r?\n/).map((l) => l.split(',')); return rs.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]]))); };
const sa1 = JSON.parse(fs.readFileSync(path.join(B, 'raw/sa1_greater_adelaide.json'), 'utf8'));
const g33 = csv('raw/gcp/2021Census_G33_SA_SA1.csv'), g02 = new Map(csv('raw/gcp/2021Census_G02_SA_SA1.csv').map((r) => [r.SA1_CODE_2021, r]));
const codes = new Set(sa1.features.map((f) => f.properties.code));
const cols = SPEC.columns;
const rows = g33.filter((r) => codes.has(r.SA1_CODE_2021)).map((r) => {
    const o = { SA1_CODE_2021: r.SA1_CODE_2021 };
    for (const c of cols) o[c] = +r[c];
    const md = +g02.get(r.SA1_CODE_2021)?.Median_tot_hhd_inc_weekly;
    o.Median_tot_hhd_inc_weekly = md > 0 ? md : null;
    return o;
});
const table = J.tableFromObjects(rows, { name: 'Household income, 2021 Census' });
const p = A.newProject({ name: 'Adelaide: household income within 800 m of anywhere', lat: -34.93, lng: 138.6, basemap: 'ink' });
p.settings.origin = { lat: -34.93, lng: 138.6 };
const manifest = { boundaries: [{ id: sa1.set, tolerance_m: sa1.manifest_tolerance }], licences: {} };
const r = BD.addBoundaries(p, { name: 'Greater Adelaide SA1s', set: sa1.set, features: sa1.features, manifest, place: 'Greater Adelaide' });
const dl = D.findDataLayer(p, r.layer_id);
dl.attribution = 'SA1 boundaries: ABS ASGS Edition 3 (2021). Household income: ABS 2021 Census of Population and Housing, General Community Profile tables G33 and G02. Australian Bureau of Statistics, © Commonwealth of Australia, CC BY 4.0.';
const blob = 'b_adlincome2021';
const link = J.linkDataset(p, { layer: dl.id, table, blob, name: 'Household income, 2021 Census', key: 'SA1_CODE_2021', form: 'wide', source: { url: 'https://www.abs.gov.au/census/find-census-data/datapacks', refreshed: '2026-11-29' } });
const ds = link.dataset, tables = { [ds.id]: table };
S.setDataStyle(p, { layer: dl.id, by: `data:${ds.id}:Median_tot_hhd_inc_weekly`, method: 'manual', breaks: SPEC.breaks, palette: SPEC.palette, opacity: 0.78, labels: 'none' }, tables);
dl.style.title = 'Median household income a week, 2021';
const labels = [{ column: 'Median_tot_hhd_inc_weekly', dataset: ds.id, label: 'Median household income a week (ABS)' }, { column: 'Tot_Tot', dataset: ds.id, label: 'Households' }];
S.setColumnLabels(p, { layer: dl.id, labels });
PR.setProbe(p, { layer: dl.id, probe: { ...SPEC.probe, path: N.path || SPEC.probe.path || [] } });
p.view = { center: [-34.85, 138.67], zoom: 11.4 };
for (const v of N.views || []) V.addView(p, { name: v.name, note: v.note, mode: 'plan', plan: { center: v.center, zoom: v.zoom, basemap: 'ink' } });
delete p.cloud;
const out = path.join(PL, 'templates', 'adelaide-income-nearby'); fs.mkdirSync(out, { recursive: true });
const rnd = (x) => (Array.isArray(x) ? x.map(rnd) : typeof x === 'number' && !Number.isInteger(x) ? Math.round(x * 1e5) / 1e5 : x);
for (const a of p.annotations) if (a.coords) a.coords = rnd(a.coords);
fs.writeFileSync(path.join(out, 'household-income-table.txt'), J.packTable(table));
fs.writeFileSync(path.join(out, 'project.json'), JSON.stringify({ format: 'map-overlay-project', version: 1, project: p, blobs: { [blob]: 'household-income-table.txt' } }));
console.log('areas', r.areas, 'shapes', r.shapes, 'tolerance', r.tolerance_m, 'matched', ds.report?.matched, 'unmatched', ds.report?.unmatched, 'size', fs.statSync(path.join(out, 'project.json')).size, 'table', fs.statSync(path.join(out, 'household-income-table.txt')).size);
