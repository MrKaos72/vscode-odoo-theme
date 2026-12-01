#!/usr/bin/env node
'use strict';
// Generates icons/*.svg and icons/odoo-icon-theme.json.
// The brand colors (purple and teal) come from palette.json (monorepo root); the other
// icon colors are mid-tones chosen to stay visible on both dark and light sidebars.
// Usage: node scripts/build-icons.js

const fs = require('fs');
const path = require('path');

const PACKAGE_DIR = path.resolve(__dirname, '..');
const ICONS_DIR = path.join(PACKAGE_DIR, 'icons');
const THEME_FILE = path.join(ICONS_DIR, 'odoo-icon-theme.json');
const PALETTE_PATH = path.resolve(PACKAGE_DIR, '..', '..', 'palette.json');

// ---------------------------------------------------------------------------
// Colors
// ---------------------------------------------------------------------------

function brandColors() {
  const { colors } = JSON.parse(fs.readFileSync(PALETTE_PATH, 'utf8')).variants.dark;
  const resolve = (name) => {
    const value = colors[name];
    if (!value) throw new Error(`palette.json has no color "${name}" in the dark variant`);
    return value.startsWith('$') ? resolve(value.slice(1)) : value;
  };
  return {
    primary: resolve('primary'),
    secondary: resolve('secondary'),
    accent: resolve('accent'),
    teal: resolve('class'),
  };
}

const C = {
  ...brandColors(),
  neutral: '#9A8F97',
  folder: '#8C7A88',
  glyph: '#FFFFFF',
  dark: '#2B262A',
  // Files
  python: '#3B7BBF',
  pythonAlt: '#F2C94C',
  xml: '#E9925F',
  js: '#F2C94C',
  ts: '#3178C6',
  json: '#D9A93B',
  css: '#4F8FD6',
  scss: '#CD6799',
  html: '#E4572E',
  csv: '#3FA35B',
  po: '#4F8FD6',
  markdown: '#5A9BD5',
  rst: '#7F9CC0',
  yaml: '#D05A6E',
  config: '#8E9AAF',
  env: '#D9B13B',
  image: '#A67DC9',
  svg: '#E0A03C',
  font: '#D2697A',
  shell: '#4CAF50',
  sql: '#E38C2D',
  git: '#E8663D',
  docker: '#2496ED',
  lock: '#A89A5C',
  license: '#D4A93B',
  readme: '#4F9FD6',
  changelog: '#5DB39C',
  pdf: '#D9534F',
  archive: '#B08A5A',
  spreadsheet: '#2E9A5A',
  npm: '#CB3837',
  // Odoo folders
  models: '#2BA3A9',
  views: '#E9925F',
  security: '#D9534F',
  controllers: '#6C7FE0',
  wizard: '#B06BC9',
  report: '#C9A227',
  data: '#A1785C',
  demo: '#9C8AD6',
  i18n: '#4F8FD6',
  static: '#C2779F',
  tests: '#45B07A',
  migrations: '#D9824A',
  // Other folders
  github: '#6B7C9C',
  vscode: '#3B9BE0',
  configDir: '#6A9F8F',
  src: '#3F7FBF',
  lib: '#8A7FB5',
  dist: '#C46C4A',
  docs: '#5BA0C9',
  scripts: '#4E9A6A',
  fonts: '#B07A9F',
  nodeModules: '#7A9A3A',
  venv: '#3B7BBF',
  cache: '#7D7279',
};

// ---------------------------------------------------------------------------
// Shapes (16x16 viewBox)
// ---------------------------------------------------------------------------

const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">${body}</svg>\n`;

const r = (n) => Math.round(n * 100) / 100;

const stroke = (d, color, width = 1.5) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${r(width)}" stroke-linecap="round" stroke-linejoin="round"/>`;

const fill = (d, color) => `<path d="${d}" fill="${color}"/>`;

const circle = (cx, cy, rad, color, width) =>
  width
    ? `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="none" stroke="${color}" stroke-width="${r(width)}"/>`
    : `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="${color}"/>`;

// Glyphs, drawn in a 10x10 box. Each takes a color and a stroke-width factor `k`
// so the same drawing works small (inside a folder) and large (as a file icon).
const GLYPHS = {
  cube: (c, k = 1) => stroke('M5 .8 9.2 3v4.2L5 9.4.8 7.2V3zM.8 3 5 5.2 9.2 3M5 5.2v4.2', c, 1.4 * k),
  eye: (c, k = 1) => stroke('M.6 5Q5-.6 9.4 5 5 10.6.6 5z', c, 1.4 * k) + circle(5, 5, 1.6, c),
  shield: (c) => fill('M5 .6l4.2 1.6v2.9c0 2.4-1.9 4-4.2 4.5C2.7 9.1.8 7.5.8 5.1V2.2z', c),
  arrows: (c, k = 1) => stroke('M1 3h7.5M6.5 1l2 2-2 2M9 7H1.5M3.5 5l-2 2 2 2', c, 1.4 * k),
  sparkle: (c) => fill('M5 .4l1.25 3.35L9.6 5 6.25 6.25 5 9.6 3.75 6.25.4 5l3.35-1.25z', c),
  bars: (c, k = 1) => stroke('M1.6 9V5.5M5 9V1.2M8.4 9V3.6', c, 2 * k),
  database: (c, k = 1) =>
    stroke('M1 2.5C1 .7 9 .7 9 2.5v5c0 1.8-8 1.8-8 0z', c, 1.3 * k) +
    stroke('M1 2.5c0 1.8 8 1.8 8 0M1 5c0 1.8 8 1.8 8 0', c, 1.1 * k),
  play: (c) => fill('M2.2.8 9.2 5l-7 4.2z', c),
  globe: (c, k = 1) =>
    circle(5, 5, 4.2, c, 1.2 * k) + stroke('M5 .8C2.8 3 2.8 7 5 9.2 7.2 7 7.2 3 5 .8zM.8 5h8.4', c, 1.1 * k),
  image: (c, k = 1) =>
    stroke('M1.6.8h6.8a.8.8 0 0 1 .8.8v6.8a.8.8 0 0 1-.8.8H1.6a.8.8 0 0 1-.8-.8V1.6a.8.8 0 0 1 .8-.8z', c, 1.2 * k) +
    fill('M1.6 8.4 4 5.4l1.8 2 1.3-1.4 1.3 2.4z', c) + circle(6.8, 3.2, 1, c),
  check: (c, k = 1) => stroke('M1 5.3 3.8 8.1 9 2', c, 1.8 * k),
  gear: (c, k = 1) => {
    const teeth = [];
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      teeth.push(`M${r(5 + 3.1 * Math.cos(a))} ${r(5 + 3.1 * Math.sin(a))}L${r(5 + 4.4 * Math.cos(a))} ${r(5 + 4.4 * Math.sin(a))}`);
    }
    return stroke(teeth.join(''), c, 1.6 * k) + circle(5, 5, 2.4, c, 1.4 * k);
  },
  branch: (c, k = 1) =>
    circle(2.4, 1.9, 1.2, c, 1.2 * k) + circle(2.4, 8.1, 1.2, c, 1.2 * k) + circle(7.6, 3.2, 1.2, c, 1.2 * k) +
    stroke('M2.4 3.1v3.8M7.6 4.4c0 2-5.2 1.2-5.2 2.5', c, 1.2 * k),
  code: (c, k = 1) => stroke('M3 2 .6 5 3 8M7 2l2.4 3L7 8M5.9 1.2 4.1 8.8', c, 1.3 * k),
  layers: (c, k = 1) => stroke('M5 .8 9.2 3 5 5.2.8 3zM.8 5.2 5 7.4l4.2-2.2M.8 7.2 5 9.4l4.2-2.2', c, 1.2 * k),
  download: (c, k = 1) => stroke('M5 .8v5.6M2.4 4 5 6.6 7.6 4M1 9.2h8', c, 1.5 * k),
  lines: (c, k = 1) => stroke('M1 1.8h8M1 5h8M1 8.2h5', c, 1.5 * k),
  terminal: (c, k = 1) => stroke('M1 1.8 4.4 5 1 8.2M5.6 8.4h3.6', c, 1.5 * k),
  letter: (c, k = 1) => stroke('M1 9.2 5 .8l4 8.4M2.6 6h4.8', c, 1.4 * k),
  arrowUp: (c, k = 1) => stroke('M5 9.2V1.2M1.6 4.6 5 1.2l3.4 3.4', c, 1.6 * k),
  box: (c, k = 1) => stroke('M.8 1h8.4v2.4H.8zM1.6 3.4V9h6.8V3.4M3.8 5.4h2.4', c, 1.2 * k),
  clock: (c, k = 1) => circle(5, 5, 4.1, c, 1.2 * k) + stroke('M5 2.4V5l1.8 1.3', c, 1.2 * k),
  key: (c, k = 1) => circle(2.8, 5, 1.9, c, 1.3 * k) + stroke('M4.7 5h4.5M7.6 5v1.9M9.2 5v1.5', c, 1.3 * k),
  lock: (c, k = 1) =>
    fill('M1.4 4.4h7.2a.6.6 0 0 1 .6.6v4a.6.6 0 0 1-.6.6H1.4a.6.6 0 0 1-.6-.6V5a.6.6 0 0 1 .6-.6z', c) +
    stroke('M2.9 4.4V3a2.1 2.1 0 0 1 4.2 0v1.4', c, 1.2 * k),
  info: (c, k = 1) => circle(5, 5, 4.2, c, 1.2 * k) + stroke('M5 4.6v2.8', c, 1.4 * k) + circle(5, 2.9, 0.75, c),
  ribbon: (c, k = 1) => circle(5, 3.6, 2.8, c, 1.3 * k) + stroke('M3.2 6 2.5 9.4 5 8.3l2.5 1.1L6.8 6', c, 1.2 * k),
  history: (c, k = 1) =>
    stroke('M1.3 5a3.7 3.7 0 1 0 1.1-2.6M1 1v2.4h2.4M5 3v2.2l1.6 1', c, 1.2 * k),
  // Stacked shipping containers.
  container: (c) =>
    [[0.6, 6.4, 4.2], [5.2, 6.4, 4.2], [2.9, 3.6, 4.2], [2.9, 0.8, 4.2]]
      .map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="2.4" rx=".4" fill="${c}"/>`)
      .join(''),
  list: (c, k = 1) => stroke('M1 1.8h.01M1 5h.01M1 8.2h.01', c, 2 * k) + stroke('M3.4 1.8H9M3.4 5H9M3.4 8.2h4', c, 1.4 * k),
  markdown: (c, k = 1) => stroke('M.8 7.8V2.2l2.2 2.8 2.2-2.8v5.6M7.6 2.2v5.4M6.1 6.1l1.5 1.5 1.5-1.5', c, 1.3 * k),
  bezier: (c, k = 1) =>
    stroke('M1.6 8.4C2.5 3 7.5 7 8.4 1.6', c, 1.3 * k) + circle(1.6, 8.4, 1.1, c) + circle(8.4, 1.6, 1.1, c),
};

// --- Folders ---------------------------------------------------------------

const FOLDER_CLOSED = 'M1.5 3.5a1 1 0 0 1 1-1h3.6l1.6 1.6h5.8a1 1 0 0 1 1 1v7.4a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z';
const FOLDER_BACK = 'M1.5 3.5a1 1 0 0 1 1-1h3.6l1.6 1.6h5.3a1 1 0 0 1 1 1v1.3H4.1L1.5 12.2z';
const FOLDER_FRONT = 'M4 6.9h11.2a.5.5 0 0 1 .47.66l-1.9 5.3a1 1 0 0 1-.94.64H1.9a.5.5 0 0 1-.47-.66l2-5.3A1 1 0 0 1 4 6.9z';

function folderIcons(color, glyph) {
  const g = glyph ? GLYPHS[glyph](C.glyph) : '';
  const closedGlyph = glyph ? `<g transform="translate(5 5.6) scale(.65)">${g}</g>` : '';
  const openGlyph = glyph ? `<g transform="translate(5.2 7.6) scale(.58)">${g}</g>` : '';
  return {
    closed: svg(`<path d="${FOLDER_CLOSED}" fill="${color}"/>${closedGlyph}`),
    open: svg(
      `<path d="${FOLDER_BACK}" fill="${color}" opacity=".7"/><path d="${FOLDER_FRONT}" fill="${color}"/>${openGlyph}`
    ),
  };
}

// --- File building blocks --------------------------------------------------

// A glyph drawn on its own, scaled to fill the 16x16 icon.
const big = (glyph, color) => `<g transform="translate(1 1) scale(1.4)">${GLYPHS[glyph](color, 0.78)}</g>`;

// A filled rounded tile with a white glyph on it.
const tile = (glyph, color, fg = C.glyph) =>
  `<rect x="1.5" y="1.5" width="13" height="13" rx="2.4" fill="${color}"/>` +
  `<g transform="translate(3.5 3.5) scale(.9)">${GLYPHS[glyph](fg)}</g>`;

const DOC_OUTLINE = 'M3.5 1.5h5.8l3.2 3.2v9a.8.8 0 0 1-.8.8h-8.2a.8.8 0 0 1-.8-.8V2.3a.8.8 0 0 1 .8-.8z';
const DOC_FILLED = 'M3.5 1h5.6L13 4.9v9.3a.8.8 0 0 1-.8.8H3.5a.8.8 0 0 1-.8-.8V1.8a.8.8 0 0 1 .8-.8z';

// A page with a folded corner, outlined, optionally with text lines.
const page = (color, withLines) =>
  stroke(DOC_OUTLINE, color, 1.2) + stroke('M9.2 1.6v3.2h3.2', color, 1.2) +
  (withLines ? stroke('M5.2 8h5.6M5.2 10.6h4', color, 1.1) : '');

// A filled page with white lines.
const filledPage = (color) =>
  fill(DOC_FILLED, color) + stroke('M5.2 7.6h5.6M5.2 10.2h5.6M5.2 12.6h3.2', C.glyph, 1.2);

const braces = (color) =>
  stroke(
    'M5.5 2.5C4 2.5 4 3.5 4 5v1.3C4 7.4 3.5 8 2.5 8 3.5 8 4 8.6 4 9.7V11c0 1.5 0 2.5 1.5 2.5' +
      'M10.5 2.5c1.5 0 1.5 1 1.5 2.5v1.3c0 1.1.5 1.7 1.5 1.7-1 0-1.5.6-1.5 1.7V11c0 1.5 0 2.5-1.5 2.5',
    color,
    1.5
  );

const hash = (color) => stroke('M6.3 2.5 5 13.5M11 2.5 9.7 13.5M2.5 6h11M2.2 10h11', color, 1.5);

const bubble = (color, filled) =>
  filled
    ? fill('M3 2h10a1.5 1.5 0 0 1 1.5 1.5v6.5A1.5 1.5 0 0 1 13 11.5H7.2L4 14.3v-2.8H3A1.5 1.5 0 0 1 1.5 10V3.5A1.5 1.5 0 0 1 3 2z', color) +
      stroke('M4.5 5.2h7M4.5 8.2h4.5', C.glyph, 1.3)
    : stroke('M3 2.5h10a1 1 0 0 1 1 1V10a1 1 0 0 1-1 1H7.2L4.5 13.4V11H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1z', color, 1.3) +
      stroke('M4.8 5.4h6.4M4.8 8.1h4', color, 1.2);

// ---------------------------------------------------------------------------
// File icons
// ---------------------------------------------------------------------------

const FILES = {
  file: page(C.neutral, false),

  // Odoo
  manifest:
    `<rect x="1" y="1" width="14" height="14" rx="3.2" fill="${C.primary}"/>` +
    circle(8, 8, 3.6, C.teal, 2.2),
  init:
    `<rect x="1.75" y="1.75" width="12.5" height="12.5" rx="2.8" fill="none" stroke="${C.accent}" stroke-width="1.5"/>` +
    circle(8, 8, 2.2, C.teal),
  access:
    fill('M8 1 14 3.3v4.1c0 3.4-2.6 5.8-6 6.6-3.4-.8-6-3.2-6-6.6V3.3z', C.secondary) +
    circle(8, 6.4, 1.6, C.glyph) + fill('M7.2 7.2h1.6l.4 3.4H6.8z', C.glyph),
  'odoo-config': tile('gear', C.primary, C.teal),
  po: bubble(C.po, true),
  pot: bubble(C.po, false),

  // Languages
  python:
    `<rect x="1.5" y="1.5" width="8" height="8" rx="2.4" fill="${C.python}"/>` +
    `<rect x="6.5" y="6.5" width="8" height="8" rx="2.4" fill="${C.pythonAlt}"/>` +
    circle(4.1, 4.1, 1, C.glyph) + circle(11.9, 11.9, 1, C.dark),
  xml: stroke('M5 4 1.5 8 5 12M11 4l3.5 4-3.5 4M9.3 2.8 6.7 13.2', C.xml, 1.6),
  html: stroke('M5.5 4 2 8l3.5 4M10.5 4 14 8l-3.5 4', C.html, 1.7) + circle(8, 8, 1.2, C.html),
  javascript:
    `<rect x="1.5" y="1.5" width="13" height="13" rx="2.4" fill="${C.js}"/>` +
    stroke('M10.3 5v5.1a2 2 0 0 1-4 .2', C.dark, 1.7),
  typescript:
    `<rect x="1.5" y="1.5" width="13" height="13" rx="2.4" fill="${C.ts}"/>` +
    stroke('M4.5 6h6M7.5 6v6', C.glyph, 1.7),
  json: braces(C.json),
  css: hash(C.css),
  scss: hash(C.scss),
  shell: tile('terminal', C.shell),
  sql: big('database', C.sql),

  // Data and docs
  csv:
    stroke('M2.8 2.5h10.4a.8.8 0 0 1 .8.8v9.4a.8.8 0 0 1-.8.8H2.8a.8.8 0 0 1-.8-.8V3.3a.8.8 0 0 1 .8-.8z', C.csv, 1.3) +
    stroke('M2 6.3h12M2 9.8h12M6.5 2.5v11', C.csv, 1.1),
  spreadsheet:
    `<rect x="1.5" y="1.5" width="13" height="13" rx="2.4" fill="${C.spreadsheet}"/>` +
    stroke('M1.8 6.2h12.4M1.8 10h12.4M6.2 1.8v12.4', C.glyph, 1.1),
  yaml: big('list', C.yaml),
  markdown: big('markdown', C.markdown),
  rst: page(C.rst, true),
  text: page(C.neutral, true),
  pdf: filledPage(C.pdf),
  readme: big('info', C.readme),
  changelog: big('history', C.changelog),
  license: big('ribbon', C.license),

  // Media
  image: big('image', C.image),
  svg: big('bezier', C.svg),
  font: big('letter', C.font),
  archive: big('box', C.archive),

  // Tooling
  config: big('gear', C.config),
  env: big('key', C.env),
  git: big('branch', C.git),
  docker: big('container', C.docker),
  lock: big('lock', C.lock),
  npm: tile('box', C.npm),
  'python-package': tile('box', C.python),
};

// ---------------------------------------------------------------------------
// Folder icons: [color, glyph, names]
// ---------------------------------------------------------------------------

const FOLDERS = {
  default: [C.folder, null, []],
  // Odoo addon
  models: [C.models, 'cube', ['models']],
  views: [C.views, 'eye', ['views', 'templates']],
  security: [C.security, 'shield', ['security']],
  controllers: [C.controllers, 'arrows', ['controllers']],
  wizard: [C.wizard, 'sparkle', ['wizard', 'wizards']],
  report: [C.report, 'bars', ['report', 'reports']],
  data: [C.data, 'database', ['data']],
  demo: [C.demo, 'play', ['demo']],
  i18n: [C.i18n, 'globe', ['i18n', 'i18n_extra', 'locale', 'locales', 'translations']],
  static: [C.static, 'image', ['static', 'assets', 'images', 'img', 'icons', 'media']],
  tests: [C.tests, 'check', ['tests', 'test', '__tests__', 'spec']],
  migrations: [C.migrations, 'arrowUp', ['migrations', 'upgrades', 'upgrade', 'upgrade_code']],
  // Common project folders
  git: [C.git, 'branch', ['.git']],
  github: [C.github, 'branch', ['.github', '.gitlab']],
  vscode: [C.vscode, 'gear', ['.vscode']],
  config: [C.configDir, 'gear', ['config', 'configs', 'conf', '.config', 'etc', 'settings']],
  src: [C.src, 'code', ['src', 'source', 'components']],
  lib: [C.lib, 'layers', ['lib', 'libs', 'vendor', 'third_party', 'packages']],
  dist: [C.dist, 'download', ['dist', 'build', 'out', 'output']],
  docs: [C.docs, 'lines', ['docs', 'doc', 'documentation']],
  scripts: [C.scripts, 'terminal', ['scripts', 'bin', 'tools']],
  fonts: [C.fonts, 'letter', ['fonts', 'font']],
  'node-modules': [C.nodeModules, 'box', ['node_modules']],
  venv: [C.venv, 'box', ['venv', '.venv', 'env', 'virtualenv']],
  cache: [C.cache, 'clock', ['__pycache__', '.pytest_cache', '.mypy_cache', '.ruff_cache', '.cache']],
};

// ---------------------------------------------------------------------------
// Associations
// ---------------------------------------------------------------------------

// Exact file names (case-insensitive in VS Code). They win over extensions.
const FILE_NAMES = {
  // Odoo
  '__manifest__.py': 'manifest',
  '__openerp__.py': 'manifest',
  '__init__.py': 'init',
  'ir.model.access.csv': 'access',
  'odoo.conf': 'odoo-config',
  'odoo.cfg': 'odoo-config',
  '.odoorc': 'odoo-config',
  '.openerp_serverrc': 'odoo-config',
  'openerp-server.conf': 'odoo-config',
  // Python packaging
  'requirements.txt': 'python-package',
  'requirements-dev.txt': 'python-package',
  'requirements-test.txt': 'python-package',
  'setup.py': 'python-package',
  'setup.cfg': 'python-package',
  'pyproject.toml': 'python-package',
  // Node packaging
  'package.json': 'npm',
  'package-lock.json': 'lock',
  'yarn.lock': 'lock',
  'pnpm-lock.yaml': 'lock',
  'poetry.lock': 'lock',
  'pipfile.lock': 'lock',
  'uv.lock': 'lock',
  // Docs
  'readme.md': 'readme',
  'readme.rst': 'readme',
  'readme.txt': 'readme',
  readme: 'readme',
  'changelog.md': 'changelog',
  changelog: 'changelog',
  'changes.md': 'changelog',
  'history.md': 'changelog',
  license: 'license',
  'license.md': 'license',
  'license.txt': 'license',
  licence: 'license',
  copying: 'license',
  // Git
  '.gitignore': 'git',
  '.gitattributes': 'git',
  '.gitmodules': 'git',
  '.gitkeep': 'git',
  // Docker
  dockerfile: 'docker',
  '.dockerignore': 'docker',
  'docker-compose.yml': 'docker',
  'docker-compose.yaml': 'docker',
  'compose.yml': 'docker',
  'compose.yaml': 'docker',
  // Config
  '.env': 'env',
  '.env.example': 'env',
  '.env.local': 'env',
  '.editorconfig': 'config',
  '.pylintrc': 'config',
  '.flake8': 'config',
  '.pre-commit-config.yaml': 'config',
  '.prettierrc': 'config',
  '.eslintrc.json': 'config',
  '.npmrc': 'config',
  '.nvmrc': 'config',
  '.vscodeignore': 'config',
};

const FILE_EXTENSIONS = {
  py: 'python',
  pyi: 'python',
  xml: 'xml',
  html: 'html',
  htm: 'html',
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  jsx: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  json: 'json',
  jsonc: 'json',
  css: 'css',
  scss: 'scss',
  sass: 'scss',
  less: 'css',
  sh: 'shell',
  bash: 'shell',
  zsh: 'shell',
  ps1: 'shell',
  bat: 'shell',
  cmd: 'shell',
  sql: 'sql',
  csv: 'csv',
  xlsx: 'spreadsheet',
  xls: 'spreadsheet',
  ods: 'spreadsheet',
  po: 'po',
  pot: 'pot',
  yml: 'yaml',
  yaml: 'yaml',
  md: 'markdown',
  markdown: 'markdown',
  rst: 'rst',
  txt: 'text',
  log: 'text',
  pdf: 'pdf',
  png: 'image',
  jpg: 'image',
  jpeg: 'image',
  gif: 'image',
  webp: 'image',
  avif: 'image',
  bmp: 'image',
  ico: 'image',
  svg: 'svg',
  ttf: 'font',
  otf: 'font',
  woff: 'font',
  woff2: 'font',
  eot: 'font',
  zip: 'archive',
  tar: 'archive',
  gz: 'archive',
  tgz: 'archive',
  '7z': 'archive',
  rar: 'archive',
  toml: 'config',
  ini: 'config',
  cfg: 'config',
  conf: 'config',
  env: 'env',
  lock: 'lock',
};

const LANGUAGE_IDS = {
  python: 'python',
  xml: 'xml',
  html: 'html',
  javascript: 'javascript',
  javascriptreact: 'javascript',
  typescript: 'typescript',
  typescriptreact: 'typescript',
  json: 'json',
  jsonc: 'json',
  css: 'css',
  scss: 'scss',
  less: 'css',
  shellscript: 'shell',
  powershell: 'shell',
  bat: 'shell',
  sql: 'sql',
  yaml: 'yaml',
  markdown: 'markdown',
  restructuredtext: 'rst',
  plaintext: 'text',
  dockerfile: 'docker',
  ignore: 'git',
  ini: 'config',
  toml: 'config',
  dotenv: 'env',
};

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------

function main() {
  fs.mkdirSync(ICONS_DIR, { recursive: true });
  for (const f of fs.readdirSync(ICONS_DIR)) {
    if (f.endsWith('.svg')) fs.unlinkSync(path.join(ICONS_DIR, f));
  }

  const iconDefinitions = {};
  const define = (id, file, content) => {
    fs.writeFileSync(path.join(ICONS_DIR, file), content, 'utf8');
    iconDefinitions[id] = { iconPath: `./${file}` };
  };

  for (const [id, body] of Object.entries(FILES)) {
    define(`_file_${id}`, `file-${id}.svg`, svg(body));
  }

  const folderNames = {};
  const folderNamesExpanded = {};
  for (const [id, [color, glyph, names]] of Object.entries(FOLDERS)) {
    const { closed, open } = folderIcons(color, glyph);
    define(`_folder_${id}`, `folder-${id}.svg`, closed);
    define(`_folder_${id}_open`, `folder-${id}-open.svg`, open);
    for (const name of names) {
      if (folderNames[name]) throw new Error(`Folder name "${name}" is mapped twice`);
      folderNames[name] = `_folder_${id}`;
      folderNamesExpanded[name] = `_folder_${id}_open`;
    }
  }

  const prefix = (map) => Object.fromEntries(Object.entries(map).map(([k, v]) => [k, `_file_${v}`]));

  const theme = {
    iconDefinitions,
    file: '_file_file',
    folder: '_folder_default',
    folderExpanded: '_folder_default_open',
    rootFolder: '_folder_default',
    rootFolderExpanded: '_folder_default_open',
    fileNames: prefix(FILE_NAMES),
    fileExtensions: prefix(FILE_EXTENSIONS),
    languageIds: prefix(LANGUAGE_IDS),
    folderNames,
    folderNamesExpanded,
  };

  // Every referenced icon must exist, and every file icon must be used.
  const refs = [
    theme.file, theme.folder, theme.folderExpanded, theme.rootFolder, theme.rootFolderExpanded,
    ...Object.values(theme.fileNames), ...Object.values(theme.fileExtensions),
    ...Object.values(theme.languageIds), ...Object.values(folderNames), ...Object.values(folderNamesExpanded),
  ];
  const missing = refs.filter((ref) => !iconDefinitions[ref]);
  if (missing.length) throw new Error(`Undefined icons: ${[...new Set(missing)].join(', ')}`);
  const unused = Object.keys(FILES).map((id) => `_file_${id}`).filter((id) => !refs.includes(id));
  if (unused.length) throw new Error(`Unused file icons: ${unused.join(', ')}`);

  fs.writeFileSync(THEME_FILE, JSON.stringify(theme, null, 2) + '\n', 'utf8');
  console.log(`✔ Odoo Icons → icons/ (${Object.keys(iconDefinitions).length} SVG icons, ` +
    `${Object.keys(FILE_NAMES).length} file names, ${Object.keys(FILE_EXTENSIONS).length} extensions, ` +
    `${Object.keys(LANGUAGE_IDS).length} languages, ${Object.keys(folderNames).length} folder names)`);
}

try {
  main();
} catch (err) {
  console.error(`✖ Failed to build the icons: ${err.message}`);
  process.exit(1);
}
