/**
 * Pure-SVG Primary Manuscript Single-Stroke Tracing Font (Zaner-Bloser style).
 *
 * Normalized vertical metrics (100 units = top guideline to baseline):
 *   y = 0    -> Top solid guideline (cap height / ascender)
 *   y = 50   -> Dashed midline (x-height)
 *   y = 100  -> Bottom solid baseline
 *   y = 132  -> Descender limit (g, j, p, q, y)
 *
 * All glyph paths use strictly M, L, and C (cubic Bezier) commands so they scale
 * deterministically into physical print points with zero svg2pdf.js arc quirks.
 */

export interface VectorGlyph {
  width: number;
  paths: string[];
}

export interface PositionedTracingItem {
  key: string;
  scaledPaths: string[];
  fallbackChar?: string;
  xPt: number;
  widthPt: number;
}

const K = 0.55228475;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function ovalPath(cx: number, cy: number, rx: number, ry: number): string {
  const kx = rx * K;
  const ky = ry * K;
  return [
    `M ${round2(cx)} ${round2(cy - ry)}`,
    `C ${round2(cx + kx)} ${round2(cy - ry)} ${round2(cx + rx)} ${round2(cy - ky)} ${round2(cx + rx)} ${round2(cy)}`,
    `C ${round2(cx + rx)} ${round2(cy + ky)} ${round2(cx + kx)} ${round2(cy + ry)} ${round2(cx)} ${round2(cy + ry)}`,
    `C ${round2(cx - kx)} ${round2(cy + ry)} ${round2(cx - rx)} ${round2(cy + ky)} ${round2(cx - rx)} ${round2(cy)}`,
    `C ${round2(cx - rx)} ${round2(cy - ky)} ${round2(cx - kx)} ${round2(cy - ry)} ${round2(cx)} ${round2(cy - ry)}`,
  ].join(' ');
}

function dotStroke(cx: number, cy: number): string {
  return `M ${round2(cx)} ${round2(cy - 1.5)} L ${round2(cx)} ${round2(cy + 1.5)}`;
}

const GLYPHS: Record<string, VectorGlyph> = {
  ' ': { width: 42, paths: [] },
  '-': { width: 38, paths: ['M 7 66 L 31 66'] },
  "'": { width: 20, paths: ['M 10 4 L 10 24'] },
  '.': { width: 22, paths: [ovalPath(11, 96, 3.2, 3.2)] },
  ',': { width: 22, paths: ['M 12 94 C 12 104 9 110 5 114'] },
  '!': { width: 24, paths: ['M 12 2 L 12 74', dotStroke(12, 95)] },
  '&': {
    width: 68,
    paths: [
      'M 58 98 L 16 44 C 8 34 8 16 20 8 C 32 0 46 8 46 22 C 46 34 34 42 22 50 C 8 60 4 74 10 86 C 16 98 34 102 46 92 C 54 84 60 70 62 56',
    ],
  },

  // Uppercase A-Z (y: 0..100)
  A: {
    width: 66,
    paths: ['M 33 2 L 6 99', 'M 33 2 L 60 99', 'M 16 66 L 50 66'],
  },
  B: {
    width: 60,
    paths: [
      'M 8 2 L 8 98',
      'M 8 2 L 34 2 C 48 2 54 11 54 24 C 54 38 46 48 32 48 L 8 48',
      'M 8 48 L 36 48 C 50 48 56 59 56 73 C 56 88 48 98 34 98 L 8 98',
    ],
  },
  C: {
    width: 62,
    paths: [
      'M 56 22 C 50 7 38 1 28 1 C 12 1 4 22 4 50 C 4 78 12 99 28 99 C 40 99 51 92 56 78',
    ],
  },
  D: {
    width: 64,
    paths: [
      'M 8 2 L 8 98',
      'M 8 2 L 28 2 C 49 2 58 21 58 50 C 58 79 49 98 28 98 L 8 98',
    ],
  },
  E: {
    width: 56,
    paths: ['M 8 2 L 8 98', 'M 8 2 L 50 2', 'M 8 49 L 44 49', 'M 8 98 L 51 98'],
  },
  F: {
    width: 54,
    paths: ['M 8 2 L 8 98', 'M 8 2 L 49 2', 'M 8 50 L 42 50'],
  },
  G: {
    width: 66,
    paths: [
      'M 58 22 C 52 7 40 1 29 1 C 12 1 4 22 4 50 C 4 78 13 99 31 99 C 48 99 59 86 59 68 L 59 54 L 34 54',
    ],
  },
  H: {
    width: 64,
    paths: ['M 8 2 L 8 98', 'M 56 2 L 56 98', 'M 8 50 L 56 50'],
  },
  I: {
    width: 42,
    paths: ['M 21 2 L 21 98', 'M 6 2 L 36 2', 'M 6 98 L 36 98'],
  },
  J: {
    width: 56,
    paths: [
      'M 12 2 L 50 2',
      'M 38 2 L 38 74 C 38 91 29 99 18 99 C 9 99 4 92 4 82',
    ],
  },
  K: {
    width: 62,
    paths: ['M 8 2 L 8 98', 'M 54 2 L 10 52', 'M 22 40 L 56 98'],
  },
  L: {
    width: 54,
    paths: ['M 8 2 L 8 98 L 49 98'],
  },
  M: {
    width: 78,
    paths: ['M 8 98 L 8 2 L 39 94 L 70 2 L 70 98'],
  },
  N: {
    width: 64,
    paths: ['M 8 98 L 8 2 L 56 98 L 56 2'],
  },
  O: {
    width: 68,
    paths: [ovalPath(34, 50, 29, 48.5)],
  },
  P: {
    width: 58,
    paths: [
      'M 8 2 L 8 98',
      'M 8 2 L 34 2 C 48 2 54 12 54 27 C 54 42 47 52 33 52 L 8 52',
    ],
  },
  Q: {
    width: 70,
    paths: [ovalPath(34, 50, 29, 48.5), 'M 42 74 L 64 100'],
  },
  R: {
    width: 60,
    paths: [
      'M 8 2 L 8 98',
      'M 8 2 L 34 2 C 48 2 54 12 54 26 C 54 40 47 50 33 50 L 8 50',
      'M 32 50 L 55 98',
    ],
  },
  S: {
    width: 58,
    paths: [
      'M 52 20 C 49 7 39 1 28 1 C 14 1 6 10 6 23 C 6 38 18 44 31 49 C 45 54 54 61 54 75 C 54 90 43 99 28 99 C 14 99 6 91 4 79',
    ],
  },
  T: {
    width: 60,
    paths: ['M 4 2 L 56 2', 'M 30 2 L 30 98'],
  },
  U: {
    width: 64,
    paths: ['M 8 2 L 8 68 C 8 89 17 99 32 99 C 47 99 56 89 56 68 L 56 2'],
  },
  V: {
    width: 64,
    paths: ['M 6 2 L 32 98 L 58 2'],
  },
  W: {
    width: 86,
    paths: ['M 6 2 L 24 98 L 43 20 L 62 98 L 80 2'],
  },
  X: {
    width: 62,
    paths: ['M 7 2 L 55 98', 'M 55 2 L 7 98'],
  },
  Y: {
    width: 62,
    paths: ['M 6 2 L 31 52', 'M 56 2 L 31 52', 'M 31 52 L 31 98'],
  },
  Z: {
    width: 58,
    paths: ['M 6 2 L 52 2 L 6 98 L 53 98'],
  },

  // Lowercase a-z (primary ball-and-stick manuscript: x-height y=50..100, ascenders y=0, descenders y=132)
  a: {
    width: 56,
    paths: [ovalPath(26, 75, 21, 24), 'M 47 51 L 47 99'],
  },
  b: {
    width: 56,
    paths: ['M 8 2 L 8 99', ovalPath(29, 75, 21, 24)],
  },
  c: {
    width: 50,
    paths: [
      'M 45 62 C 41 53 33 50 25 50 C 12 50 5 61 5 75 C 5 89 12 99 25 99 C 34 99 41 95 45 87',
    ],
  },
  d: {
    width: 56,
    paths: [ovalPath(26, 75, 21, 24), 'M 47 2 L 47 99'],
  },
  e: {
    width: 52,
    paths: [
      'M 6 74 L 46 74 C 46 59 38 50 26 50 C 13 50 5 61 5 75 C 5 89 13 99 27 99 C 36 99 42 95 46 89',
    ],
  },
  f: {
    width: 38,
    paths: [
      'M 34 10 C 31 3 26 1 21 1 C 14 1 11 8 11 20 L 11 99',
      'M 3 50 L 29 50',
    ],
  },
  g: {
    width: 56,
    paths: [
      ovalPath(26, 75, 21, 24),
      'M 47 51 L 47 110 C 47 125 38 132 25 132 C 16 132 10 128 7 122',
    ],
  },
  h: {
    width: 54,
    paths: [
      'M 8 2 L 8 99',
      'M 8 72 C 8 56 17 50 28 50 C 40 50 46 58 46 72 L 46 99',
    ],
  },
  i: {
    width: 24,
    paths: ['M 12 51 L 12 99', dotStroke(12, 31)],
  },
  j: {
    width: 28,
    paths: [
      'M 18 51 L 18 112 C 18 125 13 132 5 132 C 2 132 0 131 -1 129',
      dotStroke(18, 31),
    ],
  },
  k: {
    width: 50,
    paths: ['M 8 2 L 8 99', 'M 43 50 L 10 78', 'M 20 69 L 45 99'],
  },
  l: {
    width: 22,
    paths: ['M 11 2 L 11 99'],
  },
  m: {
    width: 78,
    paths: [
      'M 7 51 L 7 99',
      'M 7 71 C 7 56 15 50 24 50 C 33 50 39 57 39 71 L 39 99',
      'M 39 71 C 39 56 47 50 56 50 C 65 50 71 57 71 71 L 71 99',
    ],
  },
  n: {
    width: 54,
    paths: [
      'M 8 51 L 8 99',
      'M 8 72 C 8 56 17 50 28 50 C 40 50 46 58 46 72 L 46 99',
    ],
  },
  o: {
    width: 56,
    paths: [ovalPath(28, 75, 22, 24)],
  },
  p: {
    width: 56,
    paths: ['M 8 51 L 8 132', ovalPath(29, 75, 21, 24)],
  },
  q: {
    width: 56,
    paths: [ovalPath(26, 75, 21, 24), 'M 47 51 L 47 132'],
  },
  r: {
    width: 40,
    paths: ['M 8 51 L 8 99', 'M 8 72 C 8 56 18 50 33 50'],
  },
  s: {
    width: 48,
    paths: [
      'M 42 61 C 40 53 33 50 24 50 C 13 50 6 55 6 63 C 6 71 14 73 25 76 C 36 78 43 81 43 89 C 43 96 35 99 24 99 C 14 99 7 95 5 88',
    ],
  },
  t: {
    width: 38,
    paths: ['M 18 18 L 18 88 C 18 96 22 99 30 99', 'M 5 50 L 32 50'],
  },
  u: {
    width: 54,
    paths: [
      'M 8 51 L 8 78 C 8 92 15 99 26 99 C 38 99 46 91 46 77',
      'M 46 51 L 46 99',
    ],
  },
  v: {
    width: 50,
    paths: ['M 5 51 L 25 99 L 45 51'],
  },
  w: {
    width: 72,
    paths: ['M 5 51 L 19 99 L 36 56 L 53 99 L 67 51'],
  },
  x: {
    width: 48,
    paths: ['M 6 51 L 42 99', 'M 42 51 L 6 99'],
  },
  y: {
    width: 52,
    paths: ['M 6 51 L 26 99', 'M 46 51 L 16 132'],
  },
  z: {
    width: 48,
    paths: ['M 6 51 L 42 51 L 6 99 L 43 99'],
  },

  // Digits 0-9 (y: 0..100)
  '0': {
    width: 58,
    paths: [ovalPath(29, 50, 23, 48)],
  },
  '1': {
    width: 40,
    paths: ['M 12 18 L 22 4 L 22 98', 'M 8 98 L 34 98'],
  },
  '2': {
    width: 56,
    paths: [
      'M 8 24 C 9 9 18 2 29 2 C 42 2 50 11 50 24 C 50 40 36 54 6 98 L 51 98',
    ],
  },
  '3': {
    width: 56,
    paths: [
      'M 9 16 C 14 5 22 2 30 2 C 42 2 50 10 50 23 C 50 36 42 46 27 48 C 43 50 52 60 52 74 C 52 89 42 99 28 99 C 17 99 10 94 6 84',
    ],
  },
  '4': {
    width: 58,
    paths: ['M 39 98 L 39 2 L 6 68 L 53 68'],
  },
  '5': {
    width: 56,
    paths: [
      'M 48 2 L 12 2 L 9 46 C 14 41 21 38 29 38 C 43 38 51 49 51 67 C 51 86 41 99 26 99 C 15 99 8 93 5 83',
    ],
  },
  '6': {
    width: 56,
    paths: [
      'M 46 14 C 41 5 34 2 27 2 C 13 2 6 22 6 56 C 6 84 14 99 29 99 C 43 99 51 87 51 71 C 51 54 42 44 28 44 C 16 44 8 52 6 64',
    ],
  },
  '7': {
    width: 56,
    paths: ['M 6 2 L 50 2 L 19 98'],
  },
  '8': {
    width: 58,
    paths: [ovalPath(29, 25, 20, 23), ovalPath(29, 73.5, 23, 25)],
  },
  '9': {
    width: 56,
    paths: [
      ovalPath(28, 28, 22, 26),
      'M 50 28 L 50 52 C 50 82 40 99 24 99 C 16 99 10 95 7 88',
    ],
  },
};

const LETTER_TRACKING = 8;

/**
 * Transform a normalized SVG path (using only M, L, C commands) directly into
 * physical print-point coordinates so strokeWidth and strokeDasharray stay
 * completely uniform across any scaling factor in both browsers and svg2pdf.js.
 */
function transformPathToPoints(
  d: string,
  originX: number,
  originY: number,
  scale: number
): string {
  const tokens = d.trim().split(/\s+/);
  const out: string[] = [];
  let i = 0;

  while (i < tokens.length) {
    const cmd = tokens[i];
    if (cmd === 'M' || cmd === 'L') {
      const x = Number(tokens[i + 1]);
      const y = Number(tokens[i + 2]);
      out.push(
        cmd,
        String(round2(originX + x * scale)),
        String(round2(originY + y * scale))
      );
      i += 3;
    } else if (cmd === 'C') {
      const coords: string[] = [];
      for (let pair = 0; pair < 3; pair += 1) {
        const x = Number(tokens[i + 1 + pair * 2]);
        const y = Number(tokens[i + 2 + pair * 2]);
        coords.push(
          String(round2(originX + x * scale)),
          String(round2(originY + y * scale))
        );
      }
      out.push('C', ...coords);
      i += 7;
    } else {
      i += 1;
    }
  }

  return out.join(' ');
}

export function measureNormalizedWidth(text: string): number {
  const chars = Array.from(text);
  if (chars.length === 0) {
    return 0;
  }

  let total = 0;
  chars.forEach((char, index) => {
    const glyph = GLYPHS[char];
    total += glyph ? glyph.width : 54;
    if (index < chars.length - 1) {
      total += LETTER_TRACKING;
    }
  });
  return total;
}

export function layoutTracingText(
  text: string,
  rowStartX: number,
  rowWidth: number,
  topLineY: number,
  lineHeightPt: number,
  scaleMultiplier: number,
  align: 'left' | 'center' = 'left'
): {
  items: PositionedTracingItem[];
  effectiveScale: number;
  renderedWidthPt: number;
} {
  const cleaned = text.trim();
  if (!cleaned) {
    return { items: [], effectiveScale: lineHeightPt / 100, renderedWidthPt: 0 };
  }

  const normalizedWidth = measureNormalizedWidth(cleaned);
  // Base scale aligns normalized y=0..100 directly to topLineY..bottomLineY
  const baseScale = (lineHeightPt / 100) * scaleMultiplier;
  const maxUsableWidth = Math.max(40, rowWidth - 12);
  const naturalWidthPt = normalizedWidth * baseScale;
  const fitRatio =
    naturalWidthPt > maxUsableWidth ? maxUsableWidth / naturalWidthPt : 1;
  const effectiveScale = baseScale * fitRatio;

  // Keep baseline pinned cleanly at topLineY + lineHeightPt when scaled down/up
  // Wait: for primary tracing, letters look best when baseline stays anchored on the
  // bottom solid line (or when scaleMultiplier <= 1, scaled proportionally).
  // Actually, keeping topY = topLineY + (lineHeightPt - 100 * effectiveScale) keeps
  // every letter seated solidly on the baseline!
  // Wait: if effectiveScale <= lineHeightPt / 100 (e.g. long name auto-shrunk),
  // centering vertically or seating on baseline? Seating on baseline is true handwriting!
  // Let's seat on baseline (y=100 maps to topLineY + lineHeightPt) AND clamp scale so
  // cap height never exceeds lineHeightPt!
  const clampedScale = Math.min(effectiveScale, lineHeightPt / 100);
  const baselineY = topLineY + lineHeightPt;
  const glyphOriginY = baselineY - 100 * clampedScale;

  const renderedWidthPt = normalizedWidth * clampedScale;
  const startX =
    align === 'center'
      ? rowStartX + (rowWidth - renderedWidthPt) / 2
      : rowStartX + 6;

  let cursorX = startX;
  const chars = Array.from(cleaned);
  const items: PositionedTracingItem[] = chars.map((char, index) => {
    const glyph = GLYPHS[char];
    const advanceNorm = glyph ? glyph.width : 54;
    const widthPt = advanceNorm * clampedScale;

    const item: PositionedTracingItem = glyph
      ? {
          key: `${index}-${char}`,
          scaledPaths: glyph.paths.map((p) =>
            transformPathToPoints(p, cursorX, glyphOriginY, clampedScale)
          ),
          xPt: cursorX,
          widthPt,
        }
      : {
          key: `${index}-${char}`,
          scaledPaths: [],
          fallbackChar: char,
          xPt: cursorX,
          widthPt,
        };

    cursorX += widthPt + LETTER_TRACKING * clampedScale;
    return item;
  });

  return { items, effectiveScale: clampedScale, renderedWidthPt };
}
