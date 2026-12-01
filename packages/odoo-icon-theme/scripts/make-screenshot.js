#!/usr/bin/env node
'use strict';
// Generates images/screenshot.png: the VS Code explorer showing the sample addon
// (samples/sale_order_priority/) with Odoo Icons, in Odoo Dark and Odoo Light side by side.
// Icons come from icons/ (resolved the way VS Code does) and the sidebar colors from the
// generated color themes, so the image follows both. It renders an HTML page with headless
// Chrome or Edge; set CHROME_PATH if the browser is not found.
// Not run in CI. Usage: node scripts/make-screenshot.js

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');

const PACKAGE_DIR = path.resolve(__dirname, '..');
const ROOT = path.resolve(PACKAGE_DIR, '..', '..');
const ICONS_DIR = path.join(PACKAGE_DIR, 'icons');
const THEMES_DIR = path.join(ROOT, 'packages', 'odoo-color-theme', 'themes');
const ADDON = path.join(ROOT, 'samples', 'sale_order_priority');
const OUT = path.join(PACKAGE_DIR, 'images', 'screenshot.png');

// Folders shown collapsed, relative to the addon, to keep the tree readable.
const COLLAPSED = new Set(['controllers', 'data', 'demo', 'migrations', 'static/description', 'static/src', 'tests']);
const SELECTED = '__manifest__.py';
const VARIANTS = [
  ['dark', 'Odoo Dark'],
  ['light', 'Odoo Light'],
];

const PANEL_WIDTH = 300;
const ROW = 22;
const INDENT = 8;
const GAP = 24;
const PAD = 24;
const HEADER = 35 + ROW; // view title + section header

// ---------------------------------------------------------------------------
// Icon resolution (fileNames, then the longest matching extension, then the default)
// ---------------------------------------------------------------------------

const theme = JSON.parse(fs.readFileSync(path.join(ICONS_DIR, 'odoo-icon-theme.json'), 'utf8'));
const dataUris = new Map();

function iconUri(id) {
  if (!dataUris.has(id)) {
    const file = path.join(ICONS_DIR, theme.iconDefinitions[id].iconPath);
    dataUris.set(id, `data:image/svg+xml;base64,${fs.readFileSync(file).toString('base64')}`);
  }
  return dataUris.get(id);
}

function fileIcon(name) {
  const lower = name.toLowerCase();
  if (theme.fileNames[lower]) return theme.fileNames[lower];
  const parts = lower.split('.');
  for (let i = 1; i < parts.length; i++) {
    const ext = parts.slice(i).join('.');
    if (theme.fileExtensions[ext]) return theme.fileExtensions[ext];
  }
  return theme.file;
}

function folderIcon(name, open) {
  const lower = name.toLowerCase();
  if (open) return theme.folderNamesExpanded[lower] || theme.folderExpanded;
  return theme.folderNames[lower] || theme.folder;
}

// ---------------------------------------------------------------------------
// Tree
// ---------------------------------------------------------------------------

// Folders first, then files, each sorted by name like VS Code's default sort order.
function entries(dir) {
  const compare = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
  const all = fs.readdirSync(dir, { withFileTypes: true });
  return [...all.filter((e) => e.isDirectory()).sort(compare), ...all.filter((e) => !e.isDirectory()).sort(compare)];
}

function rows(dir, rel = '', depth = 0) {
  const out = [];
  for (const e of entries(dir)) {
    const relPath = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) {
      const open = !COLLAPSED.has(relPath);
      out.push({ name: e.name, depth, folder: true, open, icon: folderIcon(e.name, open) });
      if (open) out.push(...rows(path.join(dir, e.name), relPath, depth + 1));
    } else {
      out.push({ name: e.name, depth, folder: false, icon: fileIcon(e.name), selected: relPath === SELECTED });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// HTML
// ---------------------------------------------------------------------------

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const chevron = (open, color) =>
  `<svg width="16" height="16" viewBox="0 0 16 16"><path d="${open ? 'M4 6l4 4 4-4' : 'M6 4l4 4-4 4'}" ` +
  `fill="none" stroke="${color}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function panel(variant, label, tree) {
  const c = JSON.parse(fs.readFileSync(path.join(THEMES_DIR, `odoo-${variant}-color-theme.json`), 'utf8')).colors;
  const fg = c['sideBar.foreground'];
  const guides = c['tree.indentGuidesStroke'];
  const body = tree
    .map((r) => {
      const guideLines = Array.from({ length: r.depth }, (_, i) =>
        `<span class="guide" style="left:${12 + i * (INDENT + 8)}px;background:${guides}"></span>`).join('');
      const bg = r.selected ? `background:${c['list.activeSelectionBackground']};outline:1px solid ${c['list.focusOutline']};outline-offset:-1px;` : '';
      return `<div class="row" style="${bg}padding-left:${4 + r.depth * (INDENT + 8)}px">${guideLines}` +
        `<span class="twistie">${r.folder ? chevron(r.open, fg) : ''}</span>` +
        `<img src="${iconUri(r.icon)}" width="16" height="16"><span class="label">${esc(r.name)}</span></div>`;
    })
    .join('');
  return `<div class="panel" style="background:${c['sideBar.background']};color:${fg};border:1px solid ${c['sideBar.border']}">
    <div class="title" style="color:${c['sideBarTitle.foreground']}">EXPLORER<span class="variant">${esc(label)}</span></div>
    <div class="section" style="background:${c['sideBarSectionHeader.background']};color:${c['sideBarSectionHeader.foreground']}">${chevron(true, fg)}SALE_ORDER_PRIORITY</div>
    ${body}</div>`;
}

function html(tree) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; }
    body { background: transparent; padding: ${PAD}px; display: flex; gap: ${GAP}px; align-items: flex-start;
      font: 13px "Segoe UI", -apple-system, BlinkMacSystemFont, Ubuntu, sans-serif; }
    .panel { width: ${PANEL_WIDTH}px; border-radius: 8px; overflow: hidden; padding-bottom: 8px; }
    .title { height: 35px; line-height: 35px; padding: 0 20px; font-size: 11px; letter-spacing: .04em; display: flex; justify-content: space-between; }
    .variant { opacity: .6; letter-spacing: 0; }
    .section { height: ${ROW}px; display: flex; align-items: center; font-size: 11px; font-weight: 700; padding-left: 2px; }
    .row { position: relative; height: ${ROW}px; display: flex; align-items: center; white-space: nowrap; }
    .twistie { width: 16px; height: 16px; flex: none; display: flex; }
    .row img { flex: none; margin: 0 6px 0 2px; }
    .guide { position: absolute; top: 0; bottom: 0; width: 1px; }
  </style></head><body>${VARIANTS.map(([id, label]) => panel(id, label, tree)).join('')}</body></html>`;
}

// ---------------------------------------------------------------------------
// Browser
// ---------------------------------------------------------------------------

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  ].filter(Boolean);
  const found = candidates.find((p) => fs.existsSync(p));
  if (found) return found;
  for (const bin of ['google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge']) {
    try {
      return execFileSync('which', [bin], { encoding: 'utf8' }).trim();
    } catch { /* not installed */ }
  }
  throw new Error('Chrome or Edge not found. Set CHROME_PATH to the browser executable.');
}

function main() {
  const tree = rows(ADDON);
  const width = PAD * 2 + PANEL_WIDTH * VARIANTS.length + GAP * (VARIANTS.length - 1) + 2 * VARIANTS.length;
  const height = PAD * 2 + HEADER + tree.length * ROW + 8 + 2;

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'odoo-icons-'));
  const page = path.join(tmp, 'screenshot.html');
  fs.writeFileSync(page, html(tree), 'utf8');
  fs.mkdirSync(path.dirname(OUT), { recursive: true });

  execFileSync(findBrowser(), [
    '--headless',
    '--disable-gpu',
    '--hide-scrollbars',
    '--default-background-color=00000000',
    '--force-device-scale-factor=2',
    `--window-size=${width},${height}`,
    `--screenshot=${OUT}`,
    pathToFileURL(page).href,
  ], { stdio: 'ignore' });
  fs.rmSync(tmp, { recursive: true, force: true });

  if (!fs.existsSync(OUT)) throw new Error('The browser did not write the screenshot.');
  console.log(`✔ images/screenshot.png (${tree.length} rows, ${width * 2}x${height * 2})`);
}

try {
  main();
} catch (err) {
  console.error(`✖ Failed to make the screenshot: ${err.message}`);
  process.exit(1);
}
