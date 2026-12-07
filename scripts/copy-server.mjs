import { copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
copyFileSync(join(root, 'server/index.mjs'), join(root, 'dist/server.mjs'));
copyFileSync(join(root, 'server/quote.mjs'), join(root, 'dist/quote.mjs'));
