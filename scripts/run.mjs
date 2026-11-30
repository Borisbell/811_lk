import { cpSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const app = path.join(root, 'artifacts/lectarium-flow');
const supported = (version) => {
  const [major, minor] = version.replace(/^v/, '').split('.').map(Number);
  return (major === 20 && minor >= 19) || (major === 22 && minor >= 12) || major >= 23;
};
const candidates = [process.env.LECTARIUM_NODE, process.execPath];
if (process.platform === 'win32') {
  candidates.push(path.join(homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe'));
}
const node = candidates.filter(Boolean).find((candidate) => {
  if (!existsSync(candidate)) return false;
  const result = spawnSync(candidate, ['--version'], { encoding: 'utf8', windowsHide: true });
  return result.status === 0 && supported(result.stdout.trim());
});
if (!node) {
  console.error('Нужен Node.js 20.19+ или 22.12+. Рекомендуется Node.js 24. Можно задать путь через LECTARIUM_NODE.');
  process.exit(1);
}
const command = process.argv[2];
const extra = process.argv.slice(3);
const run = (script, args, cwd = root) => {
  if (!existsSync(script)) {
    console.error('Зависимости не установлены. Выполните pnpm install --frozen-lockfile.');
    process.exit(1);
  }
  const result = spawnSync(node, [script, ...args], { cwd, stdio: 'inherit', windowsHide: true });
  if (result.error) console.error(result.error.message);
  if (result.status !== 0) process.exit(result.status ?? 1);
};
const vite = path.join(app, 'node_modules/vite/bin/vite.js');
const typecheck = () => run(path.join(root, 'node_modules/typescript/bin/tsc'), ['-p', path.join(app, 'tsconfig.json'), '--noEmit']);
if (command === 'dev') run(vite, ['--config', 'vite.config.ts', ...extra], app);
else if (command === 'preview') run(vite, ['preview', '--config', 'vite.config.ts', ...extra], app);
else if (command === 'typecheck') typecheck();
else if (command === 'build') {
  typecheck();
  run(vite, ['build', '--config', 'vite.config.ts', ...extra], app);
  // Sites accepts a root-level dist directory; retain the existing local build too.
  const publicDist = path.join(root, 'dist');
  if (path.dirname(publicDist) !== path.resolve(root) || path.basename(publicDist) !== 'dist') {
    throw new Error('Unexpected public build directory');
  }
  rmSync(publicDist, { recursive: true, force: true });
  cpSync(path.join(app, 'dist/public'), publicDist, { recursive: true });
} else if (command === 'test') {
  const collect = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? collect(full) : /\.test\.(?:ts|mjs)$/.test(entry.name) ? [full] : [];
  });
  run(path.join(root, 'node_modules/tsx/dist/cli.mjs'), ['--test', ...extra, ...collect(path.join(app, 'tests')), ...collect(path.join(app, 'src'))], app);
} else {
  console.error('Команды: dev, preview, typecheck, build, test');
  process.exit(1);
}
