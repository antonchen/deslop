#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MARKET = 'deslop';
const PLUGIN_ID = 'deslop@deslop';

function parseArgs(argv) {
  let action = 'install';
  let home = process.env.CODEX_HOME || path.join(os.homedir(), '.codex');
  let codexBin = process.env.CODEX_BIN || 'codex';

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === 'install' || arg === 'uninstall' || arg === 'status') {
      action = arg;
    } else if (arg === '--home' && i + 1 < argv.length) {
      home = path.resolve(argv[++i]);
    } else if (arg === '--codex' && i + 1 < argv.length) {
      codexBin = argv[++i];
    } else {
      throw new Error(`Unknown argument: ${arg}\nUsage: node scripts/install.mjs [install|uninstall|status] [--home <dir>] [--codex <bin>]`);
    }
  }
  return { action, home, codexBin };
}

function runCodexJson(codexBin, home, args) {
  const out = execFileSync(codexBin, ['--no-daemon', 'plugin', ...args, '--json'], {
    cwd: REPO_ROOT,
    env: { ...process.env, CODEX_HOME: home },
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return JSON.parse(out);
}

function runCodexPlain(codexBin, home, args) {
  execFileSync(codexBin, ['--no-daemon', 'plugin', ...args], {
    cwd: REPO_ROOT,
    env: { ...process.env, CODEX_HOME: home },
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function getInventory(codexBin, home) {
  const markets = runCodexJson(codexBin, home, ['marketplace', 'list']);
  const market = (markets.marketplaces || []).find((m) => m.name === MARKET) || null;
  const plugins = market ? runCodexJson(codexBin, home, ['list', '--marketplace', MARKET]) : { installed: [] };
  const plugin = (plugins.installed || []).find((p) => p.pluginId === PLUGIN_ID) || null;
  return { market, plugin };
}

const { action, home, codexBin } = parseArgs(process.argv.slice(2));
const current = getInventory(codexBin, home);

if (action === 'status') {
  console.log(JSON.stringify({ codexHome: home, marketplace: current.market, plugin: current.plugin }, null, 2));
  process.exit(0);
}

if (action === 'uninstall') {
  if (current.plugin) runCodexJson(codexBin, home, ['remove', PLUGIN_ID]);
  if (current.market) runCodexPlain(codexBin, home, ['marketplace', 'remove', MARKET]);
  console.log(`Removed ${PLUGIN_ID} from ${home}`);
  process.exit(0);
}

if (current.plugin) {
  runCodexJson(codexBin, home, ['remove', PLUGIN_ID]);
}
if (current.market && path.resolve(current.market.root) !== REPO_ROOT) {
  runCodexPlain(codexBin, home, ['marketplace', 'remove', MARKET]);
}
if (!current.market || path.resolve(current.market.root) !== REPO_ROOT) {
  runCodexPlain(codexBin, home, ['marketplace', 'add', REPO_ROOT]);
}
const installed = runCodexJson(codexBin, home, ['add', PLUGIN_ID]);
console.log(
  JSON.stringify(
    {
      status: 'installed',
      codexHome: home,
      pluginId: PLUGIN_ID,
      result: installed,
      nextStep: 'In Codex CLI (/hooks) or Codex Desktop (Settings -> Hooks), review and trust the 3 deslop hooks, then start a new thread.',
    },
    null,
    2,
  ),
);
