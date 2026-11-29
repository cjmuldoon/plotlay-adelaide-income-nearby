// Greater Adelaide's SA1s and suburbs (ABS ASGS Edition 3, CC BY 4.0) from Plotlay's built-in boundaries on R2, read
// with the same engine and range requests as the app's Use boundaries, saved as GeoJSON-like JSON in raw/.
//   node scripts/fetch_areas.mjs <plotlay repo> <build dir>
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const [PL, B] = process.argv.slice(2);
const imp = (f) => import(pathToFileURL(path.join(PL, f)).href);
const BT = await imp('supabase/functions/mcp/boundaries.ts'), BD = await imp('src/core/boundaries.js');
class ToolError extends Error {}
const c = { ToolError, fetch, appUrl: () => 'https://app.plotlay.io' };
const manifest = await BT.boundaryManifest(c), io = BT.boundaryIo(c);
for (const level of ['sa1', 'sal']) {
    const plan = await BD.planBoundaries({ manifest, country: 'AU', level, extent: { within: { level: 'gccsa', name: 'Greater Adelaide' } }, io });
    console.log(level, plan.count, plan.bytes, plan.say);
    const got = await BD.loadBoundaries(plan, { io });
    fs.writeFileSync(path.join(B, 'raw', `${level}_greater_adelaide.json`), JSON.stringify({ manifest_tolerance: (manifest.boundaries.find((x) => x.id === plan.set) || {}).tolerance_m, set: plan.set, features: got.features }));
    console.log(level, 'features', got.features.length);
}
