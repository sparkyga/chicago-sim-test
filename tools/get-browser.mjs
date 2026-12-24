// Downloads the browser for the tests into node_modules, so nothing lands outside this folder.
//   npm run test:browser:install
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../node_modules/playwright/cli.js', import.meta.url));
process.exit(spawnSync(process.execPath, [cli, 'install', '--only-shell', 'chromium'], { stdio: 'inherit', env: { PLAYWRIGHT_BROWSERS_PATH: '0', ...process.env } }).status ?? 1);
