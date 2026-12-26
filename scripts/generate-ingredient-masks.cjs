/**
 * Build-time 96x96 alpha occupancy mask generator for Marugame Udon V12.
 * Reads all transparent PNGs in public/images/ingredients/ and packs each 96x96
 * binary occupancy grid into base64 (1,152 bytes per ingredient) so runtime
 * resolveMealLayout() performs fast, exact silhouette overlap checks without
 * ever reading canvas pixels per frame.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const GRID = 96;
const BYTES = (GRID * GRID) / 8; // 1152 bytes

const PNG_MAP = {
  'ebi-tempura': 'public/images/ingredients/ebi-tempura.png',
  'chicken-katsu': 'public/images/ingredients/chicken-katsu.png',
  'nori-tempura': 'public/images/ingredients/nori-tempura.png',
  'kakiage-tempura': 'public/images/ingredients/kakiage-tempura.png',
  chikuwa: 'public/images/ingredients/chikuwa.png',
  'demo-beef-sukiyaki': 'public/images/ingredients/beef-sukiyaki.png',
  'demo-soft-egg': 'public/images/ingredients/soft-egg.png',
  'demo-negi': 'public/images/ingredients/negi-scallions.png',
};

function packGrid(bits) {
  const buf = Buffer.alloc(BYTES);
  let opaqueCount = 0;
  for (let i = 0; i < GRID * GRID; i++) {
    if (bits[i]) {
      buf[i >> 3] |= 1 << (i & 7);
      opaqueCount++;
    }
  }
  return {
    b64: buf.toString('base64'),
    opaqueFraction: Number((opaqueCount / (GRID * GRID)).toFixed(4)),
  };
}

// Extract exact 96x96 alpha grids from PNGs via .NET System.Drawing
const ps = `
Add-Type -AssemblyName System.Drawing
$items = @{
  "ebi-tempura" = "public/images/ingredients/ebi-tempura.png"
  "chicken-katsu" = "public/images/ingredients/chicken-katsu.png"
  "nori-tempura" = "public/images/ingredients/nori-tempura.png"
  "kakiage-tempura" = "public/images/ingredients/kakiage-tempura.png"
  "chikuwa" = "public/images/ingredients/chikuwa.png"
  "demo-beef-sukiyaki" = "public/images/ingredients/beef-sukiyaki.png"
  "demo-soft-egg" = "public/images/ingredients/soft-egg.png"
  "demo-negi" = "public/images/ingredients/negi-scallions.png"
}
$G = 96
$result = @{}
foreach ($kv in $items.GetEnumerator()) {
  $bmp = [System.Drawing.Bitmap]::FromFile((Resolve-Path $kv.Value))
  $w = $bmp.Width; $h = $bmp.Height
  $bytes = New-Object byte[] ($G * $G / 8)
  $opaque = 0
  $minX = $G; $minY = $G; $maxX = -1; $maxY = -1
  for ($gy = 0; $gy -lt $G; $gy++) {
    $py = [int]([math]::Min($h - 1, [math]::Floor(($gy + 0.5) / $G * $h)))
    for ($gx = 0; $gx -lt $G; $gx++) {
      $px = [int]([math]::Min($w - 1, [math]::Floor(($gx + 0.5) / $G * $w)))
      $c = $bmp.GetPixel($px, $py)
      if ($c.A -ge 32) {
        $idx = $gy * $G + $gx
        $bytes[$idx -shr 3] = $bytes[$idx -shr 3] -bor (1 -shl ($idx -band 7))
        $opaque++
        if ($gx -lt $minX) { $minX = $gx }
        if ($gx -gt $maxX) { $maxX = $gx }
        if ($gy -lt $minY) { $minY = $gy }
        if ($gy -gt $maxY) { $maxY = $gy }
      }
    }
  }
  $result[$kv.Key] = @{
    width = $w
    height = $h
    aspect = [math]::Round($h / [double]$w, 4)
    opaqueFraction = [math]::Round($opaque / [double]($G * $G), 4)
    bbox = @([math]::Round($minX/$G,3), [math]::Round($minY/$G,3), [math]::Round(($maxX+1)/$G,3), [math]::Round(($maxY+1)/$G,3))
    maskB64 = [Convert]::ToBase64String($bytes)
  }
  $bmp.Dispose()
}
$result | ConvertTo-Json -Depth 5
`;

const rawJson = execFileSync('powershell', ['-NoProfile', '-Command', ps], { encoding: 'utf8' });
const pngMasks = JSON.parse(rawJson);

// Analytical 96x96 masks matching our procedural organic food visuals
function buildAnalyticalMask(fn) {
  const bits = new Uint8Array(GRID * GRID);
  let minX = GRID, minY = GRID, maxX = -1, maxY = -1;
  for (let y = 0; y < GRID; y++) {
    const ny = (y + 0.5) / GRID;
    for (let x = 0; x < GRID; x++) {
      const nx = (x + 0.5) / GRID;
      if (fn(nx, ny)) {
        bits[y * GRID + x] = 1;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const { b64, opaqueFraction } = packGrid(bits);
  return {
    width: 100,
    height: 100,
    aspect: 1,
    opaqueFraction,
    bbox: [
      Number((minX / GRID).toFixed(3)),
      Number((minY / GRID).toFixed(3)),
      Number(((maxX + 1) / GRID).toFixed(3)),
      Number(((maxY + 1) / GRID).toFixed(3)),
    ],
    maskB64: b64,
  };
}

const analytical = {
  'demo-bawang-sukiyaki': buildAnalyticalMask((x, y) => {
    const dx = (x - 0.5) / 0.38;
    const dy = (y - 0.5) / 0.28;
    return dx * dx + dy * dy <= 1;
  }),
  'demo-tenkasu': buildAnalyticalMask((x, y) => {
    const dx = (x - 0.5) / 0.34;
    const dy = (y - 0.5) / 0.32;
    return dx * dx + dy * dy <= 1;
  }),
  'demo-wakame': buildAnalyticalMask((x, y) => {
    const dx = (x - 0.5) / 0.36;
    const dy = (y - 0.52) / 0.33;
    return dx * dx + dy * dy <= 1;
  }),
  'demo-nori-strips': buildAnalyticalMask((x, y) => {
    const dx = (x - 0.5) / 0.36;
    const dy = (y - 0.5) / 0.32;
    return dx * dx + dy * dy <= 1;
  }),
  'demo-sesame': buildAnalyticalMask((x, y) => {
    const dx = (x - 0.5) / 0.4;
    const dy = (y - 0.5) / 0.4;
    return dx * dx + dy * dy <= 1 && ((Math.floor(x * 24) + Math.floor(y * 24)) % 5 === 0);
  }),
  'demo-chili-powder': buildAnalyticalMask((x, y) => {
    const dx = (x - 0.5) / 0.38;
    const dy = (y - 0.5) / 0.38;
    return dx * dx + dy * dy <= 1 && ((Math.floor(x * 26) + Math.floor(y * 26)) % 5 === 0);
  }),
  'demo-chili-oil': buildAnalyticalMask((x, y) => {
    const dx = (x - 0.5) / 0.4;
    const dy = (y - 0.5) / 0.4;
    return dx * dx + dy * dy <= 1 && ((Math.floor(x * 16) + Math.floor(y * 16)) % 4 === 0);
  }),
  'demo-spicy-mayo': buildAnalyticalMask((x, y) => {
    const dx = (x - 0.5) / 0.42;
    const dy = (y - 0.5) / 0.42;
    return dx * dx + dy * dy <= 1;
  }),
  'demo-tartar-mayo': buildAnalyticalMask((x, y) => {
    const dx = (x - 0.5) / 0.42;
    const dy = (y - 0.5) / 0.42;
    return dx * dx + dy * dy <= 1;
  }),
  'demo-abura-sauce': buildAnalyticalMask((x, y) => {
    const dx = (x - 0.5) / 0.42;
    const dy = (y - 0.5) / 0.42;
    return dx * dx + dy * dy <= 1;
  }),
};

const combined = { ...pngMasks, ...analytical };

const tsOut = `// AUTO-GENERATED by scripts/generate-ingredient-masks.cjs
// Precomputed 96x96 binary alpha occupancy masks (base64 packed) for zero-frame-cost silhouette collision checking.

export const MASK_GRID_SIZE = ${GRID};

export interface IngredientMaskMeta {
  width: number;
  height: number;
  aspect: number;
  opaqueFraction: number;
  bbox: readonly [number, number, number, number];
  maskB64: string;
}

export const INGREDIENT_MASKS: Readonly<Record<string, IngredientMaskMeta>> = ${JSON.stringify(combined, null, 2)} as const;
`;

fs.writeFileSync(path.resolve('src/data/ingredientMasks.ts'), tsOut, 'utf8');
console.log('Generated src/data/ingredientMasks.ts with', Object.keys(combined).length, 'masks.');
for (const [k, v] of Object.entries(combined)) {
  console.log(`  ${k}: ${v.width}x${v.height} aspect=${v.aspect} opaque=${(v.opaqueFraction*100).toFixed(1)}% bbox=[${v.bbox.join(',')}]`);
}
