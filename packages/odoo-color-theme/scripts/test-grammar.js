#!/usr/bin/env node
'use strict';
// Highlighting test: tokenizes files of the sample addon (samples/sale_order_priority/) with the grammars shipped with the local
// VS Code installation (MagicPython, XML, JavaScript) plus our Odoo injection, applies each theme
// and checks that specific tokens get the color of the expected role.
//
// Requires the vscode-textmate and vscode-oniguruma devDependencies (testing only; building
// the themes has no dependencies).
// If VS Code is not in a standard location: VSCODE_EXTENSIONS_DIR=<...>/resources/app/extensions
// Usage: node scripts/test-grammar.js [--verbose]

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const vsctm = require('vscode-textmate');
const oniguruma = require('vscode-oniguruma');
const { PACKAGE_DIR, loadPalette, buildTheme } = require('./lib/palette');

const SAMPLES_DIR = path.resolve(PACKAGE_DIR, '..', '..', 'samples');
const verbose = process.argv.includes('--verbose');

// Each case: file, text that identifies the line, token to look for (first occurrence) and expected role.
// role "fg" = no rule (default editor color). "scope" additionally checks for a specific scope.
// Files of the sample addon (samples/sale_order_priority/).
const ADDON = 'sale_order_priority';
const PY_ORDER = `${ADDON}/models/sale_order.py`;
const PY_PRIORITY = `${ADDON}/models/sale_order_priority.py`;
const PY_WIZARD = `${ADDON}/wizard/sale_order_priority_wizard.py`;
const XML_VIEWS = `${ADDON}/views/sale_order_views.xml`;
const XML_REPORT = `${ADDON}/report/sale_order_templates.xml`;
const JS_WIDGET = `${ADDON}/static/src/js/priority_badge_field.js`;

const CASES = [
  // Python
  { file: PY_ORDER, line: '# -*- coding', token: 'coding', role: 'comment' },
  { file: PY_ORDER, line: 'from odoo import', token: 'from', role: 'keyword' },
  { file: PY_ORDER, line: 'class SaleOrder(', token: 'class', role: 'keyword' },
  { file: PY_ORDER, line: 'class SaleOrder(', token: 'SaleOrder', role: 'class' },
  { file: PY_ORDER, line: 'class SaleOrder(', token: 'models', role: 'type' },
  { file: PY_ORDER, line: 'class SaleOrder(', token: 'Model', role: 'type' },
  { file: PY_ORDER, line: "_inherit = 'sale.order'", token: '_inherit', role: 'orm' },
  { file: PY_ORDER, line: "_inherit = 'sale.order'", token: "sale.order", role: 'string' },
  { file: PY_PRIORITY, line: '_description = "Sales', token: '_description', role: 'orm' },
  { file: PY_PRIORITY, line: "_order = 'sequence", token: '_order', role: 'orm' },
  { file: PY_PRIORITY, line: "_name = 'sale.order.priority", token: '_name', role: 'orm' },
  { file: PY_PRIORITY, line: "_name = 'sale.order.priority", token: '=', role: 'operator' },
  { file: PY_ORDER, line: 'delivery_note = fields.Text', token: 'fields', role: 'type' },
  { file: PY_ORDER, line: 'delivery_note = fields.Text', token: 'Text', role: 'type' },
  { file: PY_ORDER, line: 'delivery_note = fields.Text', token: 'delivery_note', role: 'fg' },
  { file: PY_ORDER, line: 'delivery_note = fields.Text', token: 'string', role: 'fg', scope: 'variable.parameter.function-call.python' },
  { file: PY_ORDER, line: 'delivery_note = fields.Text', token: 'True', role: 'constant' },
  { file: PY_ORDER, line: 'carrier_partner_id = fields.Many2one', token: 'Many2one', role: 'type' },
  { file: PY_ORDER, line: "@api.depends('order_line", token: '@', role: 'decorator' },
  { file: PY_ORDER, line: "@api.depends('order_line", token: 'depends', role: 'decorator' },
  { file: PY_ORDER, line: "@api.depends('order_line", token: 'order_line.price_subtotal', role: 'string' },
  { file: PY_ORDER, line: '@api.model', token: 'model', role: 'decorator' },
  { file: PY_ORDER, line: 'def _compute_cost_margin_percent(self)', token: 'def', role: 'keyword' },
  { file: PY_ORDER, line: 'def _compute_cost_margin_percent(self)', token: '_compute_cost_margin_percent', role: 'function' },
  { file: PY_ORDER, line: 'def _compute_cost_margin_percent(self)', token: 'self', role: 'self' },
  { file: PY_ORDER, line: 'for order in self:', token: 'self', role: 'self' },
  { file: PY_PRIORITY, line: 'def _get_default_color(cls)', token: 'cls', role: 'self' },
  { file: PY_ORDER, line: 'cost = sum(', token: 'sum', role: 'type' },
  { file: PY_ORDER, line: 'cost = sum(', token: 'mapped', role: 'function' },
  { file: PY_ORDER, line: '* 100 if cost', token: '100', role: 'constant' },
  { file: PY_ORDER, line: '* 100 if cost', token: '/', role: 'operator' },
  { file: PY_WIZARD, line: 'fields.Command.set', token: 'Command', role: 'type' },

  // XML / QWeb
  { file: XML_VIEWS, line: '<record id="sale_order_view_form', token: 'record', role: 'tag' },
  { file: XML_VIEWS, line: '<record id="sale_order_view_form', token: 'model', role: 'attribute' },
  { file: XML_VIEWS, line: '<record id="sale_order_view_form', token: 'ir.ui.view', role: 'string' },
  { file: XML_VIEWS, line: '<record id="sale_order_view_form', token: '<', role: 'tagPunctuation' },
  { file: XML_VIEWS, line: "<xpath expr=\"//field[@name='partner_id']\"", token: 'xpath', role: 'tag' },
  { file: XML_VIEWS, line: "<xpath expr=\"//field[@name='partner_id']\"", token: 'expr', role: 'attribute' },
  { file: XML_VIEWS, line: "<xpath expr=\"//field[@name='partner_id']\"", token: 'position', role: 'attribute' },
  { file: XML_VIEWS, line: '<!-- Sample file', token: 'Sample', role: 'comment' },
  { file: XML_REPORT, line: '<template id="report_priority_slip"', token: 'template', role: 'tag' },
  { file: XML_REPORT, line: '<div t-if=', token: 't-if', role: 'attribute' },
  { file: XML_REPORT, line: '<t t-foreach=', token: 't-foreach', role: 'attribute' },

  // JavaScript (OWL)
  { file: JS_WIDGET, line: 'import { Component, onWillStart', token: 'import', role: 'keyword' },
  { file: JS_WIDGET, line: 'import { Component, onWillStart', token: '"@odoo/owl"', role: 'string' },
  { file: JS_WIDGET, line: 'export class PriorityBadgeField', token: 'class', role: 'keyword' },
  { file: JS_WIDGET, line: 'export class PriorityBadgeField', token: 'PriorityBadgeField', role: 'class' },
  { file: JS_WIDGET, line: 'export class PriorityBadgeField', token: 'Component', role: 'type' },
  { file: JS_WIDGET, line: 'setup() {', token: 'setup', role: 'function' },
  { file: JS_WIDGET, line: 'this.orm = useService', token: 'this', role: 'self' },
  { file: JS_WIDGET, line: 'this.orm = useService', token: 'useService', role: 'function' },
  { file: JS_WIDGET, line: 'const LABEL_MAX_LENGTH', token: '12', role: 'constant' },
  { file: JS_WIDGET, line: '// Sample file', token: 'Sample', role: 'comment' },
];

const FILE_SCOPES = {
  '.py': 'source.python',
  '.xml': 'text.xml',
  '.js': 'source.js',
};

// --- Locate VS Code built-in grammars ----------------------------------------------------
function findVSCodeExtensionsDir() {
  if (process.env.VSCODE_EXTENSIONS_DIR) return process.env.VSCODE_EXTENSIONS_DIR;
  const candidates = [];
  try {
    const cmd = process.platform === 'win32' ? 'where code' : 'which code';
    for (const bin of execSync(cmd, { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean)) {
      const real = fs.realpathSync(bin);
      const root = path.dirname(path.dirname(real));
      candidates.push(path.join(root, 'resources', 'app', 'extensions'));
      // Newer Windows layout: <root>/<commit>/resources/app/extensions
      for (const d of fs.readdirSync(root)) candidates.push(path.join(root, d, 'resources', 'app', 'extensions'));
    }
  } catch { /* code is not on PATH */ }
  candidates.push(
    '/Applications/Visual Studio Code.app/Contents/Resources/app/extensions',
    '/usr/share/code/resources/app/extensions',
    '/usr/lib/code/extensions',
  );
  const found = candidates.find((p) => fs.existsSync(path.join(p, 'python', 'package.json')));
  if (!found) throw new Error('VS Code installation not found. Set VSCODE_EXTENSIONS_DIR.');
  return found;
}

// scopeName -> grammar file path, read from each extension's contributes.grammars.
function indexGrammars(extDir) {
  const map = new Map();
  for (const ext of fs.readdirSync(extDir)) {
    const pkgPath = path.join(extDir, ext, 'package.json');
    if (!fs.existsSync(pkgPath)) continue;
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    for (const g of (pkg.contributes && pkg.contributes.grammars) || []) {
      if (g.scopeName && g.path) map.set(g.scopeName, path.join(extDir, ext, g.path));
    }
  }
  const own = JSON.parse(fs.readFileSync(path.join(PACKAGE_DIR, 'package.json'), 'utf8'));
  for (const g of own.contributes.grammars) map.set(g.scopeName, path.join(PACKAGE_DIR, g.path));
  return map;
}

// --- Tokenization ---------------------------------------------------------------------------
async function createRegistry(grammarFiles) {
  const wasm = fs.readFileSync(path.join(path.dirname(require.resolve('vscode-oniguruma')), 'onig.wasm')).buffer;
  await oniguruma.loadWASM(wasm);
  return new vsctm.Registry({
    onigLib: Promise.resolve({
      createOnigScanner: (patterns) => new oniguruma.OnigScanner(patterns),
      createOnigString: (s) => new oniguruma.OnigString(s),
    }),
    loadGrammar: async (scopeName) => {
      const file = grammarFiles.get(scopeName);
      return file ? vsctm.parseRawGrammar(fs.readFileSync(file, 'utf8'), file) : null;
    },
    getInjections: (scopeName) => (scopeName === 'source.python' ? ['source.python.odoo-injection'] : undefined),
  });
}

// vscode-textmate constants (EncodedTokenAttributes): foreground color bits.
const FOREGROUND_MASK = 0b00000000111111111000000000000000;
const FOREGROUND_OFFSET = 15;

function tokenizeFile(grammar, text) {
  const lines = text.split(/\r?\n/);
  let stackA = vsctm.INITIAL;
  let stackB = vsctm.INITIAL;
  return lines.map((line) => {
    const r1 = grammar.tokenizeLine(line, stackA);
    const r2 = grammar.tokenizeLine2(line, stackB);
    stackA = r1.ruleStack;
    stackB = r2.ruleStack;
    return { line, tokens: r1.tokens, binary: r2.tokens };
  });
}

function colorAt(lineData, offset, colorMap) {
  const t = lineData.binary;
  let meta = t[1];
  for (let i = 0; i < t.length; i += 2) {
    if (t[i] <= offset) meta = t[i + 1];
    else break;
  }
  return colorMap[(meta & FOREGROUND_MASK) >>> FOREGROUND_OFFSET].toUpperCase();
}

function scopesAt(lineData, offset) {
  const tok = lineData.tokens.find((t) => t.startIndex <= offset && offset < t.endIndex);
  return tok ? tok.scopes : [];
}

async function main() {
  const extDir = findVSCodeExtensionsDir();
  console.log(`VS Code grammars: ${extDir}`);
  const registry = await createRegistry(indexGrammars(extDir));
  const palette = loadPalette();

  const grammars = {};
  for (const scope of new Set(Object.values(FILE_SCOPES))) {
    grammars[scope] = await registry.loadGrammar(scope);
    if (!grammars[scope]) throw new Error(`Could not load grammar ${scope}`);
  }

  let failures = 0;
  for (const id of Object.keys(palette.variants)) {
    const { theme } = buildTheme(palette, id);
    registry.setTheme({
      name: theme.name,
      settings: [
        { settings: { foreground: theme.colors['editor.foreground'], background: theme.colors['editor.background'] } },
        ...theme.tokenColors,
      ],
    });
    const colorMap = registry.getColorMap();
    const roleColor = Object.fromEntries(theme.tokenColors.map((r) => [r.name, r.settings.foreground]));
    roleColor.fg = theme.colors['editor.foreground'];

    const cache = {};
    let ok = 0;
    for (const c of CASES) {
      const ext = path.extname(c.file);
      const key = c.file;
      if (!cache[key]) cache[key] = tokenizeFile(grammars[FILE_SCOPES[ext]], fs.readFileSync(path.join(SAMPLES_DIR, c.file), 'utf8'));
      const lineData = cache[key].find((l) => l.line.includes(c.line));
      const label = `${c.file} «${c.token}»`;
      if (!lineData) { console.log(`  ✖ ${label}: line "${c.line}" not found`); failures++; continue; }
      const offset = lineData.line.indexOf(c.token); // first occurrence in the line
      if (offset < 0) { console.log(`  ✖ ${label}: token not found in the line`); failures++; continue; }

      const got = colorAt(lineData, offset, colorMap);
      const want = roleColor[c.role].toUpperCase();
      const scopes = scopesAt(lineData, offset);
      const scopeOk = !c.scope || scopes.some((s) => s.startsWith(c.scope));
      if (got === want && scopeOk) {
        ok++;
        if (verbose) console.log(`  ✔ ${label} → ${c.role} ${got}  [${scopes.slice(1).join(' ')}]`);
      } else {
        failures++;
        console.log(`  ✖ [${theme.name}] ${label}: expected ${c.role} ${want}, got ${got}${scopeOk ? '' : `, missing scope ${c.scope}`}\n      scopes: ${scopes.join(' ')}`);
      }
    }
    console.log(`${ok === CASES.length ? '✔' : '✖'} ${theme.name}: ${ok}/${CASES.length} tokens with the expected color`);
  }

  if (failures) {
    console.error(`\n✖ ${failures} case(s) failed`);
    process.exit(1);
  }
  console.log('\n✔ Highlighting is correct in all 4 variants (including the Odoo injection)');
}

main().catch((err) => {
  console.error(`✖ ${err.message}`);
  process.exit(1);
});
