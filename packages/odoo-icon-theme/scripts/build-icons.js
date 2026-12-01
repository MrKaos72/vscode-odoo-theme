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

const brand = brandColors();

const C = {
  ...brand,
  neutral: '#9A8F97',
  folder: '#8C7A88',
  glyph: '#FFFFFF',
  dark: '#2B262A',
  python: '#3B7BBF',
  pythonAlt: '#F2C94C',
  xml: '#E9925F',
  js: '#F2C94C',
  json: '#D9A93B',
  css: '#4F8FD6',
  scss: '#CD6799',
  csv: '#3FA35B',
  po: '#4F8FD6',
  // Folders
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
};

// ---------------------------------------------------------------------------
// Shapes (16x16 viewBox)
// ---------------------------------------------------------------------------

const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">${body}</svg>\n`;

const stroke = (d, color, width = 1.5) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

const FOLDER_CLOSED = 'M1.5 3.5a1 1 0 0 1 1-1h3.6l1.6 1.6h5.8a1 1 0 0 1 1 1v7.4a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z';
const FOLDER_BACK = 'M1.5 3.5a1 1 0 0 1 1-1h3.6l1.6 1.6h5.3a1 1 0 0 1 1 1v1.3H4.1L1.5 12.2z';
const FOLDER_FRONT = 'M4 6.9h11.2a.5.5 0 0 1 .47.66l-1.9 5.3a1 1 0 0 1-.94.64H1.9a.5.5 0 0 1-.47-.66l2-5.3A1 1 0 0 1 4 6.9z';

// Folder glyphs, drawn in a 10x10 box and scaled into the folder body.
const GLYPHS = {
  models: stroke('M5 .8 9.2 3v4.2L5 9.4.8 7.2V3zM.8 3 5 5.2 9.2 3M5 5.2v4.2', C.glyph, 1.4),
  views:
    stroke('M.6 5Q5-.6 9.4 5 5 10.6.6 5z', C.glyph, 1.4) + `<circle cx="5" cy="5" r="1.6" fill="${C.glyph}"/>`,
  security: `<path d="M5 .6l4.2 1.6v2.9c0 2.4-1.9 4-4.2 4.5C2.7 9.1.8 7.5.8 5.1V2.2z" fill="${C.glyph}"/>`,
  controllers: stroke('M1 3h7.5M6.5 1l2 2-2 2M9 7H1.5M3.5 5l-2 2 2 2', C.glyph, 1.4),
  wizard: `<path d="M5 .4l1.25 3.35L9.6 5 6.25 6.25 5 9.6 3.75 6.25.4 5l3.35-1.25z" fill="${C.glyph}"/>`,
  report: stroke('M1.6 9V5.5M5 9V1.2M8.4 9V3.6', C.glyph, 2),
  data:
    stroke('M1 2.5C1 .7 9 .7 9 2.5v5c0 1.8-8 1.8-8 0z', C.glyph, 1.3) +
    stroke('M1 2.5c0 1.8 8 1.8 8 0M1 5c0 1.8 8 1.8 8 0', C.glyph, 1.1),
  demo: `<path d="M2.2.8 9.2 5l-7 4.2z" fill="${C.glyph}"/>`,
  i18n:
    `<circle cx="5" cy="5" r="4.2" fill="none" stroke="${C.glyph}" stroke-width="1.2"/>` +
    stroke('M5 .8C2.8 3 2.8 7 5 9.2 7.2 7 7.2 3 5 .8zM.8 5h8.4', C.glyph, 1.1),
  static:
    stroke('M1.6.8h6.8a.8.8 0 0 1 .8.8v6.8a.8.8 0 0 1-.8.8H1.6a.8.8 0 0 1-.8-.8V1.6a.8.8 0 0 1 .8-.8z', C.glyph, 1.2) +
    `<path d="M1.6 8.4 4 5.4l1.8 2 1.3-1.4 1.3 2.4z" fill="${C.glyph}"/><circle cx="6.8" cy="3.2" r="1" fill="${C.glyph}"/>`,
  tests: stroke('M1 5.3 3.8 8.1 9 2', C.glyph, 1.8),
};

function folderIcons(color, glyph) {
  const closedGlyph = glyph ? `<g transform="translate(5 5.6) scale(.65)">${glyph}</g>` : '';
  const openGlyph = glyph ? `<g transform="translate(5.2 7.6) scale(.58)">${glyph}</g>` : '';
  return {
    closed: svg(`<path d="${FOLDER_CLOSED}" fill="${color}"/>${closedGlyph}`),
    open: svg(
      `<path d="${FOLDER_BACK}" fill="${color}" opacity=".7"/><path d="${FOLDER_FRONT}" fill="${color}"/>${openGlyph}`
    ),
  };
}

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
    ? `<path d="M3 2h10a1.5 1.5 0 0 1 1.5 1.5v6.5A1.5 1.5 0 0 1 13 11.5H7.2L4 14.3v-2.8H3A1.5 1.5 0 0 1 1.5 10V3.5A1.5 1.5 0 0 1 3 2z" fill="${color}"/>` +
      stroke('M4.5 5.2h7M4.5 8.2h4.5', C.glyph, 1.3)
    : stroke(
        'M3 2.5h10a1 1 0 0 1 1 1V10a1 1 0 0 1-1 1H7.2L4.5 13.4V11H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1z',
        color,
        1.3
      ) + stroke('M4.8 5.4h6.4M4.8 8.1h4', color, 1.2);

const FILES = {
  file:
    stroke('M3.5 1.5h5.8l3.2 3.2v9a.8.8 0 0 1-.8.8h-8.2a.8.8 0 0 1-.8-.8V2.3a.8.8 0 0 1 .8-.8z', C.neutral, 1.2) +
    stroke('M9.2 1.6v3.2h3.2', C.neutral, 1.2),
  manifest:
    `<rect x="1" y="1" width="14" height="14" rx="3.2" fill="${C.primary}"/>` +
    `<circle cx="8" cy="8" r="3.6" fill="none" stroke="${C.teal}" stroke-width="2.2"/>`,
  init:
    `<rect x="1.75" y="1.75" width="12.5" height="12.5" rx="2.8" fill="none" stroke="${C.accent}" stroke-width="1.5"/>` +
    `<circle cx="8" cy="8" r="2.2" fill="${C.teal}"/>`,
  python:
    `<rect x="1.5" y="1.5" width="8" height="8" rx="2.4" fill="${C.python}"/>` +
    `<rect x="6.5" y="6.5" width="8" height="8" rx="2.4" fill="${C.pythonAlt}"/>` +
    `<circle cx="4.1" cy="4.1" r="1" fill="${C.glyph}"/><circle cx="11.9" cy="11.9" r="1" fill="${C.dark}"/>`,
  xml: stroke('M5 4 1.5 8 5 12M11 4l3.5 4-3.5 4M9.3 2.8 6.7 13.2', C.xml, 1.6),
  javascript:
    `<rect x="1.5" y="1.5" width="13" height="13" rx="2.4" fill="${C.js}"/>` +
    stroke('M10.3 5v5.1a2 2 0 0 1-4 .2', C.dark, 1.7),
  json: braces(C.json),
  css: hash(C.css),
  scss: hash(C.scss),
  csv:
    stroke('M2.8 2.5h10.4a.8.8 0 0 1 .8.8v9.4a.8.8 0 0 1-.8.8H2.8a.8.8 0 0 1-.8-.8V3.3a.8.8 0 0 1 .8-.8z', C.csv, 1.3) +
    stroke('M2 6.3h12M2 9.8h12M6.5 2.5v11', C.csv, 1.1),
  access:
    `<path d="M8 1 14 3.3v4.1c0 3.4-2.6 5.8-6 6.6-3.4-.8-6-3.2-6-6.6V3.3z" fill="${C.secondary}"/>` +
    `<circle cx="8" cy="6.4" r="1.6" fill="${C.glyph}"/><path d="M7.2 7.2h1.6l.4 3.4H6.8z" fill="${C.glyph}"/>`,
  po: bubble(C.po, true),
  pot: bubble(C.po, false),
};

const FOLDERS = {
  default: { color: C.folder, names: [] },
  models: { color: C.models, names: ['models'] },
  views: { color: C.views, names: ['views'] },
  security: { color: C.security, names: ['security'] },
  controllers: { color: C.controllers, names: ['controllers'] },
  wizard: { color: C.wizard, names: ['wizard', 'wizards'] },
  report: { color: C.report, names: ['report', 'reports'] },
  data: { color: C.data, names: ['data'] },
  demo: { color: C.demo, names: ['demo'] },
  i18n: { color: C.i18n, names: ['i18n', 'i18n_extra'] },
  static: { color: C.static, names: ['static'] },
  tests: { color: C.tests, names: ['tests'] },
};

// ---------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------

const FILE_NAMES = {
  '__manifest__.py': 'manifest',
  '__openerp__.py': 'manifest',
  '__init__.py': 'init',
  'ir.model.access.csv': 'access',
};

const FILE_EXTENSIONS = {
  py: 'python',
  xml: 'xml',
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  json: 'json',
  css: 'css',
  scss: 'scss',
  csv: 'csv',
  po: 'po',
  pot: 'pot',
};

const LANGUAGE_IDS = {
  python: 'python',
  xml: 'xml',
  javascript: 'javascript',
  json: 'json',
  jsonc: 'json',
  css: 'css',
  scss: 'scss',
};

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
  for (const [id, { color, names }] of Object.entries(FOLDERS)) {
    const { closed, open } = folderIcons(color, GLYPHS[id]);
    define(`_folder_${id}`, `folder-${id}.svg`, closed);
    define(`_folder_${id}_open`, `folder-${id}-open.svg`, open);
    for (const name of names) {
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

  // Every referenced icon must exist.
  const refs = [
    theme.file, theme.folder, theme.folderExpanded, theme.rootFolder, theme.rootFolderExpanded,
    ...Object.values(theme.fileNames), ...Object.values(theme.fileExtensions),
    ...Object.values(theme.languageIds), ...Object.values(folderNames), ...Object.values(folderNamesExpanded),
  ];
  const missing = refs.filter((r) => !iconDefinitions[r]);
  if (missing.length) throw new Error(`Undefined icons: ${[...new Set(missing)].join(', ')}`);

  fs.writeFileSync(THEME_FILE, JSON.stringify(theme, null, 2) + '\n', 'utf8');
  console.log(`✔ Odoo Icons → icons/ (${Object.keys(iconDefinitions).length} SVG icons, ` +
    `${Object.keys(FILE_NAMES).length} file names, ${Object.keys(FILE_EXTENSIONS).length} extensions, ` +
    `${Object.keys(folderNames).length} folder names)`);
}

try {
  main();
} catch (err) {
  console.error(`✖ Failed to build the icons: ${err.message}`);
  process.exit(1);
}
