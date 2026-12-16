import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { join } from 'node:path';

const root = realpathSync.native('.');
const vitest = join(root, 'node_modules', 'vitest', 'vitest.mjs');

const { status } = spawnSync(process.execPath, [vitest, ...process.argv.slice(2)], {
    cwd: root,
    stdio: 'inherit',
});

process.exitCode = status ?? 1;
