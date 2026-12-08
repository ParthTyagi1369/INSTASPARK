// Resets the demo data: `npm run reset`
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data', 'db.json');
fs.rmSync(file, { force: true });
console.log('Demo data reset. Start the server to re-seed.');
