#!/usr/bin/env node
'use strict';
// Generates the 128x128 Marketplace icon of every extension from palette.json colors, with no
// dependencies. All three share the purple rounded square of the brand and add their own symbol:
//   - Odoo Theme (pack): a teal "o" ring with a dot, a nod to the logo
//   - Odoo Color Theme: four overlapping color swatches
//   - Odoo Icon Theme: a folder with a file in front of it
// The shapes are signed distance functions, supersampled to smooth the edges, and the PNG is
// encoded by hand with zlib.
// Usage: node scripts/make-icons.js

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { loadPalette, mergeVariant, resolveColors } = require('../packages/odoo-color-theme/scripts/lib/palette');
const { parseHex } = require('../packages/odoo-color-theme/scripts/lib/color');

const ROOT = path.resolve(__dirname, '..');
const SIZE = 128;
const SAMPLES = 4; // supersampling per axis to smooth edges

// ---------------------------------------------------------------------------
// PNG encoding
// ---------------------------------------------------------------------------

function crc32(buf) {
  let c;
  const table = crc32.table || (crc32.table = Array.from({ length: 256 }, (_, n) => {
    c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  }));
  let crc = 0xffffffff;
  for (const byte of buf) crc = table[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(rgba, w, h) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0; // "none" filter
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bits per channel
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// Shapes (coordinates relative to the icon center, y pointing down)
// ---------------------------------------------------------------------------

// Signed distance to a rounded rectangle centered on (cx, cy) (negative = inside).
function roundedRect(x, y, cx, cy, halfW, halfH, radius) {
  const qx = Math.abs(x - cx) - halfW + radius;
  const qy = Math.abs(y - cy) - halfH + radius;
  const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  return outside + Math.min(Math.max(qx, qy), 0) - radius;
}

// Renders an icon: the brand square, then `draw(x, y)` returns the color of the symbol at that
// point, or null to show the square.
function render(background, draw) {
  const rgba = Buffer.alloc(SIZE * SIZE * 4);
  const c = SIZE / 2;
  for (let py = 0; py < SIZE; py++) {
    for (let px = 0; px < SIZE; px++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < SAMPLES; sy++) {
        for (let sx = 0; sx < SAMPLES; sx++) {
          const x = px + (sx + 0.5) / SAMPLES - c;
          const y = py + (sy + 0.5) / SAMPLES - c;
          if (roundedRect(x, y, 0, 0, 60, 60, 26) > 0) continue; // outside the icon: transparent
          const col = draw(x, y) || background;
          r += col.r; g += col.g; b += col.b; a += 255;
        }
      }
      const n = SAMPLES * SAMPLES;
      const i = (py * SIZE + px) * 4;
      // Store the non-premultiplied color.
      const cover = a / 255;
      rgba[i] = cover ? r / cover : 0;
      rgba[i + 1] = cover ? g / cover : 0;
      rgba[i + 2] = cover ? b / cover : 0;
      rgba[i + 3] = a / n;
    }
  }
  return encodePng(rgba, SIZE, SIZE);
}

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------

// Pack: the "o" ring and a dot.
const packIcon = (col) => (x, y) => {
  if (Math.hypot(x - 36, y - 36) <= 7) return col.onPrimary;
  const d = Math.hypot(x, y + 2);
  if (d >= 22 && d <= 38) return col.secondary;
  return null;
};

// Color theme: four overlapping swatches, each cut out from the ones below by a thin gap.
const colorIcon = (col) => {
  const R = 21;
  const GAP = 3.5;
  // Topmost first.
  const swatches = [
    { cx: 15, cy: 15, color: col.onPrimary },
    { cx: -15, cy: 15, color: col.warning },
    { cx: 15, cy: -15, color: col.accent },
    { cx: -15, cy: -15, color: col.teal },
  ];
  return (x, y) => {
    for (const s of swatches) {
      const d = Math.hypot(x - s.cx, y - s.cy);
      if (d <= R) return s.color;
      if (d <= R + GAP) return null; // gap around an upper swatch
    }
    return null;
  };
};

// Icon theme: a folder with a file in front of it.
const iconThemeIcon = (col) => {
  const page = { cx: 24, cy: 18, halfW: 18, halfH: 24, r: 4 };
  const fold = 12; // size of the folded corner
  const top = page.cy - page.halfH;
  const right = page.cx + page.halfW;
  return (x, y) => {
    // File, in front.
    const dPage = roundedRect(x, y, page.cx, page.cy, page.halfW, page.halfH, page.r);
    const cut = x - right - (y - top) > -fold; // beyond the folded corner
    if (dPage <= 0 && !cut) {
      if (x >= right - fold && y <= top + fold) return col.foldColor; // the fold itself
      const lineY = [10, 20, 30].find((ly) => Math.abs(y - ly) <= 2.2);
      if (lineY !== undefined && x >= page.cx - 10 && x <= page.cx + (lineY === 30 ? 2 : 10)) return col.secondary;
      return col.teal;
    }
    // Gap between the file and the folder.
    if (dPage <= 4 && !(x - right - (y - top) > -fold + 5.5)) return null;
    // Folder: body and tab.
    if (roundedRect(x, y, -6, 4, 40, 28, 7) <= 0) return col.onPrimary;
    if (roundedRect(x, y, -30, -24, 16, 10, 6) <= 0) return col.onPrimary;
    return null;
  };
};

function main() {
  const palette = loadPalette();
  const raw = resolveColors(mergeVariant(palette, 'dark').colors, 'dark');
  const col = {};
  for (const name of ['primary', 'secondary', 'onPrimary', 'accent', 'warning']) col[name] = parseHex(raw[name]);
  col.teal = parseHex(raw.class);
  col.foldColor = parseHex(raw.function);

  const icons = [
    ['packages/odoo-theme/images/icon.png', packIcon(col)],
    ['packages/odoo-color-theme/images/icon.png', colorIcon(col)],
    ['packages/odoo-icon-theme/images/icon.png', iconThemeIcon(col)],
  ];
  for (const [file, draw] of icons) {
    const out = path.join(ROOT, file);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, render(col.primary, draw));
    console.log(`✔ ${file} (${SIZE}x${SIZE})`);
  }
}

try {
  main();
} catch (err) {
  console.error(`✖ Failed to build the extension icons: ${err.message}`);
  process.exit(1);
}
