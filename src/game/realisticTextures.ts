import * as THREE from 'three';

function createCanvasTex(
  size: number,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  paint: (ctx: CanvasRenderingContext2D, s: number) => void
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  paint(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 8;
  return tex;
}

// Simple deterministic pseudo-random generator for crisp organic textures
function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

export interface RealisticTexturePack {
  meadowGrass: THREE.CanvasTexture;
  meadowBump: THREE.CanvasTexture;
  loamSoil: THREE.CanvasTexture;
  loamBump: THREE.CanvasTexture;
  crackedClay: THREE.CanvasTexture;
  crackedBump: THREE.CanvasTexture;
  timberWood: THREE.CanvasTexture;
  timberBump: THREE.CanvasTexture;
  bark: THREE.CanvasTexture;
  barkBump: THREE.CanvasTexture;
  foliage: THREE.CanvasTexture;
  stone: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  waterRipple: THREE.CanvasTexture;
  asphalt: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  sidewalkBump: THREE.CanvasTexture;
  cobblestone: THREE.CanvasTexture;
  cobblestoneBump: THREE.CanvasTexture;
  plazaMosaic: THREE.CanvasTexture;
  plazaBump: THREE.CanvasTexture;
  limestone: THREE.CanvasTexture;
  limestoneBump: THREE.CanvasTexture;
  copperRoof: THREE.CanvasTexture;
  bronzePatina: THREE.CanvasTexture;
  sunCorona: THREE.CanvasTexture;
  brickFacade: THREE.CanvasTexture;
  brickBump: THREE.CanvasTexture;
  stuccoWall: THREE.CanvasTexture;
  buildingWindows: THREE.CanvasTexture;
  buildingWindowsEmissive: THREE.CanvasTexture;
  curtainGlass: THREE.CanvasTexture;
  curtainGlassBump: THREE.CanvasTexture;
  concretePanel: THREE.CanvasTexture;
  concretePanelBump: THREE.CanvasTexture;
  awningStripe: THREE.CanvasTexture;
  roofTile: THREE.CanvasTexture;
  hardwoodFloor: THREE.CanvasTexture;
  kitchenTile: THREE.CanvasTexture;
  carnivalStripe: THREE.CanvasTexture;
  parkPaving: THREE.CanvasTexture;
  parkPavingBump: THREE.CanvasTexture;
  poolTile: THREE.CanvasTexture;
  waterSlide: THREE.CanvasTexture;
  disposables: THREE.Texture[];
}

export function createShopSignTexture(
  title: string,
  subtitle: string,
  bgHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(title, 256, 56);

  ctx.fillStyle = '#fef3c7';
  ctx.font = '600 18px monospace';
  ctx.fillText(subtitle, 256, 94);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

export function createDoorPlaqueTexture(
  doorNumber: string,
  residentLabel: string,
  bgHex = '#0f172a'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 244, 116);

  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'center';
  ctx.font = 'bold 48px monospace';
  ctx.fillText(doorNumber, 128, 66);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 18px sans-serif';
  ctx.fillText(residentLabel, 128, 102);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

export function createDirectoryBoardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = '#14b8a6';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 364);

  ctx.fillStyle = '#14b8a6';
  ctx.fillRect(24, 24, 464, 56);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('DIRECTORIO · EDIFICIO LOS CEDROS', 256, 61);

  const rows = [
    ['RECEPCIÓN', 'Clara Medina · Atención 24h'],
    ['APTO 101', 'Tu Suite Residencial (Acceso privado)'],
    ['APTO 102', 'Elena Morales · Cocina y Nutrición'],
    ['APTO 201', 'Diego Salazar · Electrónica Micro:bit'],
    ['APTO 202', 'Natalia Rojas · Paisajismo Urbano'],
  ];
  ctx.textAlign = 'left';
  rows.forEach(([num, desc], i) => {
    const y = 128 + i * 48;
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(num, 36, y);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '19px sans-serif';
    ctx.fillText(desc, 165, y);
    ctx.fillStyle = 'rgba(148,163,184,0.28)';
    ctx.fillRect(36, y + 12, 440, 2);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

export function createPlantSignTexture(
  speciesName: string,
  codeLabel: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#3f2817';
  ctx.fillRect(0, 0, 256, 128);

  ctx.fillStyle = '#fef9ef';
  ctx.fillRect(10, 10, 236, 108);

  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 228, 100);

  ctx.fillStyle = '#15803d';
  ctx.textAlign = 'center';
  ctx.font = 'bold 18px monospace';
  ctx.fillText(codeLabel, 128, 42);

  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 21px sans-serif';
  const words = speciesName.split(' ');
  if (words.length >= 3) {
    const mid = Math.ceil(words.length / 2);
    ctx.fillText(words.slice(0, mid).join(' '), 128, 72);
    ctx.fillText(words.slice(mid).join(' '), 128, 98);
  } else {
    ctx.fillText(speciesName, 128, 84);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

export function createWindowViewTexture(tintHex = '#38bdf8'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const sky = ctx.createLinearGradient(0, 0, 0, 180);
  sky.addColorStop(0, '#60a5fa');
  sky.addColorStop(0.6, '#bae6fd');
  sky.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 256);

  // Distant mountain ridge
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.moveTo(0, 175);
  ctx.lineTo(95, 115);
  ctx.lineTo(190, 155);
  ctx.lineTo(310, 98);
  ctx.lineTo(420, 145);
  ctx.lineTo(512, 118);
  ctx.lineTo(512, 256);
  ctx.lineTo(0, 256);
  ctx.closePath();
  ctx.fill();

  // Soft city towers & warm windows
  const towers = [
    [28, 128, 54, 128, '#475569'],
    [104, 112, 62, 144, '#334155'],
    [194, 134, 48, 122, '#64748b'],
    [275, 108, 66, 148, '#3f6b8a'],
    [372, 124, 58, 132, '#457b6c'],
    [448, 138, 50, 118, '#475569'],
  ] as const;
  towers.forEach(([x, y, w, h, col]) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fef3c7';
    for (let wy = y + 10; wy < 210; wy += 18) {
      for (let wx = x + 8; wx < x + w - 10; wx += 14) {
        ctx.fillRect(wx, wy, 7, 10);
      }
    }
  });

  // Lush park tree canopy foreground
  ctx.fillStyle = '#15803d';
  for (let cx = 20; cx < 512; cx += 46) {
    ctx.beginPath();
    ctx.arc(cx, 232, 34, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = tintHex;
  ctx.globalAlpha = 0.08;
  ctx.fillRect(0, 0, 512, 256);
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

export function createBotanicalArtTexture(variant: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  const palettes = [
    {bg: '#f5f0e6', stem: '#166534', petal: '#f59e0b', sub: 'CALÉNDULA URBANA'},
    {bg: '#eef6f2', stem: '#0f766e', petal: '#e11d48', sub: 'TOMATE & ALBAHACA'},
    {bg: '#eef2ff', stem: '#1e3a8a', petal: '#38bdf8', sub: 'MICRO:BIT TELEMETRÍA'},
    {bg: '#f0fdf4', stem: '#15803d', petal: '#8b5cf6', sub: 'FLORA DE CUENCA'},
  ];
  const p = palettes[variant % palettes.length];
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, 256, 192);

  ctx.strokeStyle = 'rgba(15,23,42,0.18)';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 232, 168);

  // Botanical stem & leaves
  ctx.strokeStyle = p.stem;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(128, 152);
  ctx.quadraticCurveTo(118, 98, 128, 48);
  ctx.stroke();

  ctx.fillStyle = p.stem;
  [
    [102, 114, -0.5],
    [152, 98, 0.5],
    [104, 78, -0.45],
  ].forEach(([lx, ly, rot]) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Blossom
  ctx.fillStyle = p.petal;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(
      128 + Math.cos(a) * 16,
      48 + Math.sin(a) * 16,
      11,
      6,
      a,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(128, 48, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#334155';
  ctx.textAlign = 'center';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(p.sub, 128, 170);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

export function createRealisticTextures(): RealisticTexturePack {
  // 1. Lush natural meadow grass (organic layered blades, clover clumps, soil undertone & wildflowers)
  const meadowGrass = createCanvasTex(512, true, 46, 46, (ctx, s) => {
    ctx.fillStyle = '#40662e';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 6200; i++) {
      const x = hash2(i, 1) * s;
      const y = hash2(i, 2) * s;
      const r = 3.5 + hash2(i, 3) * 16;
      const g = Math.floor(82 + hash2(i, 4) * 68);
      const red = Math.floor(46 + hash2(i, 5) * 42);
      const b = Math.floor(28 + hash2(i, 6) * 24);
      ctx.fillStyle = `rgba(${red},${g},${b},0.26)`;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.62, hash2(i, 7) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // Fine grass blade clusters & sunlit tips
    for (let i = 0; i < 5200; i++) {
      const x = hash2(i, 11) * s;
      const y = hash2(i, 12) * s;
      const len = 6 + hash2(i, 13) * 13;
      const ang = (hash2(i, 14) - 0.5) * 1.15;
      const tipTone = hash2(i, 15);
      ctx.strokeStyle =
        tipTone > 0.72
          ? 'rgba(132,186,78,0.48)'
          : tipTone > 0.35
            ? 'rgba(92,144,54,0.44)'
            : 'rgba(42,76,28,0.5)';
      ctx.lineWidth = tipTone > 0.8 ? 1.4 : 1.05;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.sin(ang) * len, y - Math.cos(ang) * len);
      ctx.stroke();
    }
    // Tiny organic wild clover specks
    for (let i = 0; i < 95; i++) {
      const cx = hash2(i, 16) * s;
      const cy = hash2(i, 17) * s;
      ctx.fillStyle = hash2(i, 18) > 0.5 ? 'rgba(250,248,225,0.45)' : 'rgba(250,204,21,0.38)';
      ctx.beginPath();
      ctx.arc(cx, cy, 1.4 + hash2(i, 19) * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const meadowBump = createCanvasTex(512, false, 46, 46, (ctx, s) => {
    ctx.fillStyle = '#787878';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 6500; i++) {
      const x = hash2(i, 21) * s;
      const y = hash2(i, 22) * s;
      const v = Math.floor(65 + hash2(i, 23) * 165);
      ctx.fillStyle = `rgba(${v},${v},${v},0.42)`;
      ctx.fillRect(x, y, 2, 6);
    }
  });

  // 2. Rich furrowed garden loam soil
  const loamSoil = createCanvasTex(512, true, 2, 2, (ctx, s) => {
    ctx.fillStyle = '#3a2619';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 4500; i++) {
      const x = hash2(i, 31) * s;
      const y = hash2(i, 32) * s;
      const r = 1.5 + hash2(i, 33) * 5.5;
      const shade = hash2(i, 34);
      ctx.fillStyle =
        shade > 0.65
          ? 'rgba(82,55,36,0.5)'
          : shade > 0.3
            ? 'rgba(42,27,18,0.55)'
            : 'rgba(104,76,52,0.35)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Soft organic furrows
    for (let y = 0; y < s; y += 28) {
      const grad = ctx.createLinearGradient(0, y, 0, y + 28);
      grad.addColorStop(0, 'rgba(20,12,7,0.35)');
      grad.addColorStop(0.5, 'rgba(90,62,42,0.18)');
      grad.addColorStop(1, 'rgba(20,12,7,0.35)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y, s, 28);
    }
  });

  const loamBump = createCanvasTex(256, false, 2, 2, (ctx, s) => {
    ctx.fillStyle = '#777777';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 2800; i++) {
      const x = hash2(i, 41) * s;
      const y = hash2(i, 42) * s;
      const r = 1 + hash2(i, 43) * 4;
      const v = Math.floor(60 + hash2(i, 44) * 150);
      ctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // 3. Dry brittle cracked clay soil (for degraded plots & patches)
  const crackedClay = createCanvasTex(512, true, 1.5, 1.5, (ctx, s) => {
    ctx.fillStyle = '#a38765';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 2200; i++) {
      const x = hash2(i, 51) * s;
      const y = hash2(i, 52) * s;
      const r = 3 + hash2(i, 53) * 14;
      ctx.fillStyle = hash2(i, 54) > 0.5 ? 'rgba(182,154,116,0.28)' : 'rgba(130,104,74,0.28)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Natural branching desiccation cracks
    ctx.strokeStyle = '#473321';
    for (let c = 0; c < 42; c++) {
      let cx = hash2(c, 61) * s;
      let cy = hash2(c, 62) * s;
      ctx.lineWidth = 1.5 + hash2(c, 63) * 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      const segs = 4 + Math.floor(hash2(c, 64) * 5);
      for (let k = 0; k < segs; k++) {
        cx += (hash2(c * 13 + k, 65) - 0.5) * 90;
        cy += (hash2(c * 13 + k, 66) - 0.5) * 90;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  });

  const crackedBump = createCanvasTex(256, false, 1.5, 1.5, (ctx, s) => {
    ctx.fillStyle = '#b8b8b8';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = '#1a1a1a';
    for (let c = 0; c < 42; c++) {
      let cx = hash2(c, 61) * s;
      let cy = hash2(c, 62) * s;
      ctx.lineWidth = 1.2 + hash2(c, 63) * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      const segs = 4 + Math.floor(hash2(c, 64) * 5);
      for (let k = 0; k < segs; k++) {
        cx += (hash2(c * 13 + k, 65) - 0.5) * 45;
        cy += (hash2(c * 13 + k, 66) - 0.5) * 45;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  });

  // 4. Natural weathered timber planks (smooth wood grain)
  const timberWood = createCanvasTex(512, true, 1, 1, (ctx, s) => {
    ctx.fillStyle = '#8b623f';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      const wave = Math.sin(y * 0.08) * 10;
      const lum = Math.floor(118 + Math.sin(y * 0.23) * 16 + (hash2(y, 70) - 0.5) * 18);
      ctx.fillStyle = `rgb(${lum + 20}, ${lum - 16}, ${lum - 48})`;
      ctx.fillRect(0, y, s, 2);
      if (y % 128 === 0 && y > 0) {
        ctx.fillStyle = 'rgba(42,26,14,0.65)';
        ctx.fillRect(0, y - 1, s, 3);
      }
      if (Math.abs(wave) > 9.4) {
        ctx.fillStyle = 'rgba(62,40,22,0.22)';
        ctx.fillRect(0, y, s, 1);
      }
    }
    // Wood knots
    for (let k = 0; k < 6; k++) {
      const kx = hash2(k, 75) * s;
      const ky = hash2(k, 76) * s;
      ctx.strokeStyle = 'rgba(54,34,18,0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(kx, ky, 18, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  const timberBump = createCanvasTex(256, false, 1, 1, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      const v = Math.floor(110 + Math.sin(y * 0.3) * 28);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, s, 2);
    }
  });

  // 5. Realistic Tree Bark
  const bark = createCanvasTex(256, true, 2, 3, (ctx, s) => {
    ctx.fillStyle = '#4e3928';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 600; i++) {
      const x = hash2(i, 81) * s;
      const y = hash2(i, 82) * s;
      const h = 16 + hash2(i, 83) * 48;
      const w = 2 + hash2(i, 84) * 5;
      ctx.fillStyle = hash2(i, 85) > 0.5 ? 'rgba(46,32,20,0.6)' : 'rgba(102,78,56,0.35)';
      ctx.fillRect(x, y, w, h);
    }
  });

  const barkBump = createCanvasTex(256, false, 2, 3, (ctx, s) => {
    ctx.fillStyle = '#707070';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 600; i++) {
      const x = hash2(i, 81) * s;
      const y = hash2(i, 82) * s;
      const h = 16 + hash2(i, 83) * 48;
      const w = 2 + hash2(i, 84) * 5;
      const v = hash2(i, 85) > 0.5 ? 45 : 210;
      ctx.fillStyle = `rgba(${v},${v},${v},0.55)`;
      ctx.fillRect(x, y, w, h);
    }
  });

  // 6. Organic Foliage Texture
  const foliage = createCanvasTex(256, true, 2, 2, (ctx, s) => {
    ctx.fillStyle = '#3d7434';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 1600; i++) {
      const x = hash2(i, 91) * s;
      const y = hash2(i, 92) * s;
      const r = 4 + hash2(i, 93) * 10;
      const g = Math.floor(95 + hash2(i, 94) * 65);
      const red = Math.floor(45 + hash2(i, 95) * 45);
      ctx.fillStyle = `rgba(${red},${g},40,0.42)`;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.58, hash2(i, 96) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // 7. Natural Flagstone / River Rock
  const stone = createCanvasTex(256, true, 2, 2, (ctx, s) => {
    ctx.fillStyle = '#757b82';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 1800; i++) {
      const x = hash2(i, 101) * s;
      const y = hash2(i, 102) * s;
      const r = 2 + hash2(i, 103) * 9;
      const v = Math.floor(90 + hash2(i, 104) * 65);
      ctx.fillStyle = `rgba(${v},${v + 2},${v + 4},0.35)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const stoneBump = createCanvasTex(256, false, 2, 2, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 1400; i++) {
      const x = hash2(i, 101) * s;
      const y = hash2(i, 102) * s;
      const r = 2 + hash2(i, 103) * 8;
      const v = Math.floor(60 + hash2(i, 104) * 140);
      ctx.fillStyle = `rgba(${v},${v},${v},0.4)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // 8. Shimmering Creek Water Caustics
  const waterRipple = createCanvasTex(256, true, 2, 8, (ctx, s) => {
    const grad = ctx.createLinearGradient(0, 0, s, 0);
    grad.addColorStop(0, '#0c6b8e');
    grad.addColorStop(0.5, '#198fb8');
    grad.addColorStop(1, '#0c6b8e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 420; i++) {
      const x = hash2(i, 111) * s;
      const y = hash2(i, 112) * s;
      const rx = 8 + hash2(i, 113) * 24;
      const ry = 3 + hash2(i, 114) * 8;
      ctx.strokeStyle = 'rgba(186,230,253,0.28)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0.2, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  // 9. High-Detail City Asphalt Road & Aggregate Bump (512x512, rich stone grit + tire wear + subtle tar patches)
  const asphalt = createCanvasTex(512, true, 26, 26, (ctx, s) => {
    ctx.fillStyle = '#222730';
    ctx.fillRect(0, 0, s, s);
    // Subtle longitudinal wheel-track polish & bituminous overlay seams
    const wearL = ctx.createLinearGradient(0, 0, s, 0);
    wearL.addColorStop(0, 'rgba(14,18,24,0.22)');
    wearL.addColorStop(0.22, 'rgba(58,66,79,0.24)');
    wearL.addColorStop(0.5, 'rgba(15,19,26,0.2)');
    wearL.addColorStop(0.78, 'rgba(58,66,79,0.24)');
    wearL.addColorStop(1, 'rgba(14,18,24,0.22)');
    ctx.fillStyle = wearL;
    ctx.fillRect(0, 0, s, s);

    // Multi-scale crushed granite & basalt aggregate chips
    for (let i = 0; i < 12500; i++) {
      const x = hash2(i, 121) * s;
      const y = hash2(i, 122) * s;
      const tone = hash2(i, 123);
      const v = Math.floor(20 + tone * 58);
      const sz = tone > 0.84 ? 3 : tone > 0.4 ? 2 : 1;
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
      ctx.fillRect(x, y, sz, sz);
    }
    // Weathered tar repair patches
    for (let p = 0; p < 5; p++) {
      const px = hash2(p, 129) * s;
      const py = hash2(p, 130) * s;
      ctx.fillStyle = 'rgba(16,20,27,0.34)';
      ctx.beginPath();
      ctx.roundRect(px, py, 36 + hash2(p, 131) * 44, 22 + hash2(p, 132) * 30, 8);
      ctx.fill();
    }
    // Hairline sealed tar cracks with subtle glossy rim
    for (let c = 0; c < 14; c++) {
      let cx = hash2(c, 125) * s;
      let cy = hash2(c, 126) * s;
      ctx.strokeStyle = 'rgba(10,12,17,0.62)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let k = 0; k < 5; k++) {
        cx += (hash2(c * 7 + k, 127) - 0.5) * 68;
        cy += (hash2(c * 7 + k, 128) - 0.5) * 68;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  });

  const asphaltBump = createCanvasTex(512, false, 26, 26, (ctx, s) => {
    ctx.fillStyle = '#787878';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 12500; i++) {
      const x = hash2(i, 131) * s;
      const y = hash2(i, 132) * s;
      const v = Math.floor(38 + hash2(i, 133) * 185);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  });

  // 10. Architectural Interlocking Sidewalk Pavers & Recessed Joint Bump (512x512)
  const sidewalk = createCanvasTex(512, true, 32, 32, (ctx, s) => {
    ctx.fillStyle = '#6e7888';
    ctx.fillRect(0, 0, s, s);
    const tileW = 64;
    const tileH = 64;
    for (let row = 0; row < s / tileH; row++) {
      const offset = (row % 2) * (tileW / 2);
      for (let col = -1; col < s / tileW + 1; col++) {
        const px = col * tileW + offset;
        const py = row * tileH;
        const shade = Math.floor(192 + hash2(col + row * 17, 141) * 34);
        const warm = Math.floor((hash2(col * 3 + row, 142) - 0.5) * 16);
        const grad = ctx.createLinearGradient(px, py, px + tileW, py + tileH);
        grad.addColorStop(0, `rgb(${shade + warm + 6},${shade + 8},${shade + 10})`);
        grad.addColorStop(1, `rgb(${shade + warm - 8},${shade - 6},${shade - 4})`);
        ctx.fillStyle = grad;
        ctx.fillRect(px + 2, py + 2, tileW - 4, tileH - 4);

        // Top-left bevel highlight & bottom-right chamfer shadow
        ctx.strokeStyle = 'rgba(255,255,255,0.44)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px + 3, py + tileH - 3);
        ctx.lineTo(px + 3, py + 3);
        ctx.lineTo(px + tileW - 3, py + 3);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(30,41,59,0.28)';
        ctx.beginPath();
        ctx.moveTo(px + tileW - 3, py + 3);
        ctx.lineTo(px + tileW - 3, py + tileH - 3);
        ctx.lineTo(px + 3, py + tileH - 3);
        ctx.stroke();

        // Mineral granite speckle
        for (let g = 0; g < 38; g++) {
          const gx = px + 4 + hash2(col * 31 + g, row * 19) * (tileW - 8);
          const gy = py + 4 + hash2(col * 17 + g, row * 29) * (tileH - 8);
          ctx.fillStyle = g % 3 === 0 ? 'rgba(51,65,85,0.34)' : 'rgba(248,250,252,0.42)';
          ctx.fillRect(gx, gy, 2, 2);
        }
      }
    }
  });

  const sidewalkBump = createCanvasTex(512, false, 32, 32, (ctx, s) => {
    ctx.fillStyle = '#181818';
    ctx.fillRect(0, 0, s, s);
    const tileW = 64;
    const tileH = 64;
    for (let row = 0; row < s / tileH; row++) {
      const offset = (row % 2) * (tileW / 2);
      for (let col = -1; col < s / tileW + 1; col++) {
        const px = col * tileW + offset;
        const py = row * tileH;
        const v = Math.floor(178 + hash2(col + row * 17, 145) * 52);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(px + 2, py + 2, tileW - 4, tileH - 4);
      }
    }
  });

  // 10b. Park Cobblestone Pavers + Bump
  const cobblestone = createCanvasTex(512, true, 6, 6, (ctx, s) => {
    ctx.fillStyle = '#5c5852';
    ctx.fillRect(0, 0, s, s);
    const rows = 10;
    const cols = 10;
    const cw = s / cols;
    const ch = s / rows;
    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (cw * 0.48);
      for (let c = -1; c <= cols; c++) {
        const cx = c * cw + shift + cw * 0.5;
        const cy = r * ch + ch * 0.5;
        const h = hash2(c * 19 + r * 7, 148);
        const base = Math.floor(124 + h * 54);
        const warm = Math.floor((hash2(c, r * 13) - 0.5) * 20);
        ctx.fillStyle = `rgb(${base + warm},${base + Math.round(warm * 0.4)},${base - 4})`;
        ctx.beginPath();
        ctx.roundRect(cx - cw * 0.43, cy - ch * 0.41, cw * 0.86, ch * 0.82, 9);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }
  });

  const cobblestoneBump = createCanvasTex(512, false, 6, 6, (ctx, s) => {
    ctx.fillStyle = '#202020';
    ctx.fillRect(0, 0, s, s);
    const rows = 10;
    const cols = 10;
    const cw = s / cols;
    const ch = s / rows;
    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (cw * 0.48);
      for (let c = -1; c <= cols; c++) {
        const cx = c * cw + shift + cw * 0.5;
        const cy = r * ch + ch * 0.5;
        const v = Math.floor(165 + hash2(c * 19 + r * 7, 149) * 65);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.beginPath();
        ctx.roundRect(cx - cw * 0.42, cy - ch * 0.4, cw * 0.84, ch * 0.8, 9);
        ctx.fill();
      }
    }
  });

  // 10c. Grand Plaza Travertine & Granite Mosaic + Bump
  const plazaMosaic = createCanvasTex(512, true, 5, 5, (ctx, s) => {
    ctx.fillStyle = '#a89f91';
    ctx.fillRect(0, 0, s, s);
    const step = 64;
    for (let y = 0; y < s; y += step) {
      for (let x = 0; x < s; x += step) {
        const checker = ((x / step) + (y / step)) % 2 === 0;
        const n = hash2(x * 0.1, y * 0.1);
        if (checker) {
          const v = Math.floor(220 + n * 24);
          ctx.fillStyle = `rgb(${v},${v - 8},${v - 20})`;
        } else {
          const v = Math.floor(175 + n * 22);
          ctx.fillStyle = `rgb(${v + 12},${v - 4},${v - 18})`;
        }
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
        ctx.strokeStyle = 'rgba(255,250,240,0.3)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 3, y + 3, step - 6, step - 6);
      }
    }
  });

  const plazaBump = createCanvasTex(512, false, 5, 5, (ctx, s) => {
    ctx.fillStyle = '#303030';
    ctx.fillRect(0, 0, s, s);
    const step = 64;
    for (let y = 0; y < s; y += step) {
      for (let x = 0; x < s; x += step) {
        const v = Math.floor(185 + hash2(x, y) * 35);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }
  });

  // 10d. European Ashlar Limestone Cladding + Bump
  const limestone = createCanvasTex(512, true, 2, 2, (ctx, s) => {
    ctx.fillStyle = '#c2b9aa';
    ctx.fillRect(0, 0, s, s);
    const bh = 64;
    const bw = 128;
    for (let row = 0; row < s / bh; row++) {
      const off = (row % 2) * (bw / 2);
      for (let col = -1; col <= s / bw; col++) {
        const bx = col * bw + off;
        const by = row * bh;
        const v = Math.floor(214 + hash2(col * 11 + row * 7, 155) * 24);
        ctx.fillStyle = `rgb(${v},${v - 6},${v - 16})`;
        ctx.fillRect(bx + 2, by + 2, bw - 4, bh - 4);
        ctx.strokeStyle = 'rgba(255,255,255,0.25)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 3, by + 3, bw - 6, bh - 6);
      }
    }
    for (let i = 0; i < 2400; i++) {
      const gx = hash2(i, 156) * s;
      const gy = hash2(i, 157) * s;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(90,82,70,0.12)' : 'rgba(255,250,240,0.16)';
      ctx.fillRect(gx, gy, 2, 2);
    }
  });

  const limestoneBump = createCanvasTex(512, false, 2, 2, (ctx, s) => {
    ctx.fillStyle = '#383838';
    ctx.fillRect(0, 0, s, s);
    const bh = 64;
    const bw = 128;
    for (let row = 0; row < s / bh; row++) {
      const off = (row % 2) * (bw / 2);
      for (let col = -1; col <= s / bw; col++) {
        const v = Math.floor(190 + hash2(col * 11 + row * 7, 158) * 30);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(col * bw + off + 2, row * bh + 2, bw - 4, bh - 4);
      }
    }
  });

  // 10e. Standing-Seam Architectural Slate / Copper Roof
  const copperRoof = createCanvasTex(256, true, 4, 2, (ctx, s) => {
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, s, s);
    for (let x = 0; x < s; x += 24) {
      const shade = Math.floor(54 + hash2(x, 159) * 18);
      ctx.fillStyle = `rgb(${shade},${shade + 14},${shade + 22})`;
      ctx.fillRect(x + 2, 0, 20, s);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(x + 1, 0, 2, s);
      ctx.fillStyle = 'rgba(15,23,42,0.5)';
      ctx.fillRect(x, 0, 1, s);
    }
  });

  // 10f. Oxidized Bronze & Burnished Patina for Sculptures
  const bronzePatina = createCanvasTex(256, true, 2, 2, (ctx, s) => {
    const grad = ctx.createLinearGradient(0, 0, s, s);
    grad.addColorStop(0, '#7c582b');
    grad.addColorStop(0.45, '#a17332');
    grad.addColorStop(0.8, '#4e6e58');
    grad.addColorStop(1, '#7c582b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 1600; i++) {
      const x = hash2(i, 164) * s;
      const y = hash2(i, 165) * s;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(64,132,110,0.22)' : 'rgba(245,208,128,0.18)';
      ctx.fillRect(x, y, 4, 3);
    }
  });

  // 10g. Soft Radial Sun Corona Sprite Texture (zero black fringe!)
  const sunCorona = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 126);
    g.addColorStop(0, 'rgba(255,255,245,1.0)');
    g.addColorStop(0.14, 'rgba(255,248,210,0.96)');
    g.addColorStop(0.32, 'rgba(255,222,140,0.55)');
    g.addColorStop(0.62, 'rgba(255,196,100,0.16)');
    g.addColorStop(1, 'rgba(255,196,100,0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();

  // 11. Realistic Architectural Brick Facade + Recessed Mortar Bump (512x512 multi-tone masonry + weathering)
  const brickFacade = createCanvasTex(512, true, 3, 2, (ctx, s) => {
    ctx.fillStyle = '#9e9389';
    ctx.fillRect(0, 0, s, s);
    const bh = 24;
    const bw = 56;
    for (let row = 0; row < s / bh; row++) {
      const offset = (row % 2) * (bw / 2);
      for (let col = -1; col < s / bw + 1; col++) {
        const bx = col * bw + offset;
        const by = row * bh;
        const h = hash2(col + row * 19, 151);
        const r = Math.floor(168 + h * 54);
        const g = Math.floor(136 + h * 46);
        const b = Math.floor(118 + h * 38);
        const bGrad = ctx.createLinearGradient(bx, by, bx, by + bh);
        bGrad.addColorStop(0, `rgb(${r + 12},${g + 10},${b + 8})`);
        bGrad.addColorStop(1, `rgb(${r - 12},${g - 10},${b - 8})`);
        ctx.fillStyle = bGrad;
        ctx.fillRect(bx + 2, by + 2, bw - 4, bh - 4);
        for (let k = 0; k < 5; k++) {
          const sx = bx + 4 + hash2(col * 7 + k, row * 13) * (bw - 10);
          const sy = by + 4 + hash2(col * 11 + k, row * 5) * (bh - 8);
          ctx.fillStyle = k % 2 === 0 ? 'rgba(60,30,20,0.16)' : 'rgba(255,245,235,0.14)';
          ctx.fillRect(sx, sy, 4, 2);
        }
      }
    }
  });

  const brickBump = createCanvasTex(512, false, 3, 2, (ctx, s) => {
    ctx.fillStyle = '#303030';
    ctx.fillRect(0, 0, s, s);
    const bh = 24;
    const bw = 56;
    for (let row = 0; row < s / bh; row++) {
      const offset = (row % 2) * (bw / 2);
      for (let col = -1; col < s / bw + 1; col++) {
        const v = Math.floor(175 + hash2(col + row * 19, 152) * 58);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(col * bw + offset + 2, row * bh + 2, bw - 4, bh - 4);
      }
    }
  });

  // 12. Warm Architectural Stucco Plaster (512x512 troweled grain)
  const stuccoWall = createCanvasTex(512, true, 3, 3, (ctx, s) => {
    ctx.fillStyle = '#e7e0d6';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 6500; i++) {
      const x = hash2(i, 161) * s;
      const y = hash2(i, 162) * s;
      const v = Math.floor(200 + hash2(i, 163) * 48);
      ctx.fillStyle = `rgba(${v},${v - 5},${v - 11},0.34)`;
      ctx.fillRect(x, y, 4, 3);
    }
  });

  // 13. Multi-Story Urban Curtain Glass & Window Grid (Color + Emissive)
  const buildingWindows = createCanvasTex(512, true, 2, 3, (ctx, s) => {
    ctx.fillStyle = '#d6cfc7';
    ctx.fillRect(0, 0, s, s);
    // Fine wall masonry speckles around window frames
    for (let i = 0; i < 3200; i++) {
      const x = hash2(i, 169) * s;
      const y = hash2(i, 170) * s;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(90,82,74,0.12)' : 'rgba(255,255,255,0.15)';
      ctx.fillRect(x, y, 2, 2);
    }
    const cols = 4;
    const rows = 4;
    const cw = s / cols;
    const ch = s / rows;
    for (let r = 0; r < rows; r++) {
      // Concrete horizontal floor spandrel band with lip shadow
      ctx.fillStyle = 'rgba(15,23,42,0.16)';
      ctx.fillRect(0, r * ch, s, 14);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(0, r * ch + 14, s, 3);
      for (let c = 0; c < cols; c++) {
        const wx = c * cw + 18;
        const wy = r * ch + 22;
        const ww = cw - 36;
        const wh = ch - 34;

        // Exterior stone/metal window sill & frame
        ctx.fillStyle = '#283548';
        ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(wx - 6, wy + wh + 2, ww + 12, 6);

        const litSeed = hash2(c + r * 7, 171);
        const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        if (litSeed > 0.55) {
          grad.addColorStop(0, '#e0f2fe');
          grad.addColorStop(0.55, '#7dd3fc');
          grad.addColorStop(1, '#fde68a');
        } else {
          grad.addColorStop(0, '#38bdf8');
          grad.addColorStop(0.5, '#1e3a5f');
          grad.addColorStop(1, '#0f172a');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(wx, wy, ww, wh);

        // Diagonal sky specular reflection streak
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + ww * 0.45, wy);
        ctx.lineTo(wx, wy + wh * 0.55);
        ctx.closePath();
        ctx.fill();

        // Window mullion divider
        ctx.fillStyle = '#475569';
        ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh);
        ctx.fillRect(wx, wy + wh * 0.45, ww, 3);
      }
    }
  });

  const buildingWindowsEmissive = createCanvasTex(512, true, 2, 3, (ctx, s) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, s, s);
    const cols = 4;
    const rows = 4;
    const cw = s / cols;
    const ch = s / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lit = hash2(c + r * 7, 171) > 0.48;
        if (!lit) continue;
        const wx = c * cw + 20;
        const wy = r * ch + 24;
        const ww = cw - 40;
        const wh = ch - 38;
        ctx.fillStyle = hash2(c, r + 10) > 0.5 ? '#fde68a' : '#bae6fd';
        ctx.fillRect(wx, wy, ww, wh);
      }
    }
  });

  // 13b. Modern Skyscraper Reflective Curtain Glass + Mullion Bump
  const curtainGlass = createCanvasTex(512, true, 2, 4, (ctx, s) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, s, s);
    const cols = 6;
    const rows = 5;
    const cw = s / cols;
    const ch = s / rows;
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, r * ch, s, 12);
      for (let c = 0; c < cols; c++) {
        const px = c * cw + 5;
        const py = r * ch + 14;
        const pw = cw - 10;
        const ph = ch - 18;
        const seed = hash2(c * 13 + r * 7, 211);
        const grad = ctx.createLinearGradient(px, py, px + pw, py + ph);
        if (seed > 0.62) {
          grad.addColorStop(0, '#e0f2fe');
          grad.addColorStop(0.55, '#7dd3fc');
          grad.addColorStop(1, '#38bdf8');
        } else if (seed > 0.25) {
          grad.addColorStop(0, '#bae6fd');
          grad.addColorStop(0.5, '#0284c7');
          grad.addColorStop(1, '#1e3a5f');
        } else {
          grad.addColorStop(0, '#fef3c7');
          grad.addColorStop(0.5, '#93c5fd');
          grad.addColorStop(1, '#334155');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(px, py, pw, ph);
        // Interior blind reflection hint
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(px, py, pw, ph * 0.28);
      }
    }
  });

  const curtainGlassBump = createCanvasTex(512, false, 2, 4, (ctx, s) => {
    ctx.fillStyle = '#e5e5e5';
    ctx.fillRect(0, 0, s, s);
    const cols = 6;
    const rows = 5;
    const cw = s / cols;
    const ch = s / rows;
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, r * ch, s, 12);
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = '#707070';
        ctx.fillRect(c * cw + 5, r * ch + 14, cw - 10, ch - 18);
      }
    }
  });

  // 13c. Precast Architectural Concrete Cladding + Joint Bump
  const concretePanel = createCanvasTex(512, true, 3, 4, (ctx, s) => {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, s, s);
    const pw = 128;
    const ph = 85;
    for (let row = 0; row < s / ph; row++) {
      for (let col = 0; col < s / pw; col++) {
        const px = col * pw;
        const py = row * ph;
        const v = Math.floor(196 + hash2(col + row * 9, 221) * 28);
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
        ctx.fillRect(px + 2, py + 2, pw - 4, ph - 4);
        // Subtle form-tie dots
        ctx.fillStyle = 'rgba(71,85,105,0.35)';
        ctx.fillRect(px + 14, py + 14, 4, 4);
        ctx.fillRect(px + pw - 18, py + 14, 4, 4);
        ctx.fillRect(px + 14, py + ph - 18, 4, 4);
        ctx.fillRect(px + pw - 18, py + ph - 18, 4, 4);
      }
    }
  });

  const concretePanelBump = createCanvasTex(512, false, 3, 4, (ctx, s) => {
    ctx.fillStyle = '#383838';
    ctx.fillRect(0, 0, s, s);
    const pw = 128;
    const ph = 85;
    for (let row = 0; row < s / ph; row++) {
      for (let col = 0; col < s / pw; col++) {
        const v = Math.floor(185 + hash2(col + row * 9, 222) * 35);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(col * pw + 2, row * ph + 2, pw - 4, ph - 4);
      }
    }
  });

  // 14. Striped Fabric Shop Awning
  const awningStripe = createCanvasTex(256, true, 4, 1, (ctx, s) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, s / 2, s);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, s - 28, s, 28);
  });

  // 15. Terracotta / Slate Roof Shingles
  const roofTile = createCanvasTex(256, true, 4, 4, (ctx, s) => {
    ctx.fillStyle = '#8b3a24';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 16) {
      ctx.fillStyle = 'rgba(30,15,10,0.35)';
      ctx.fillRect(0, y, s, 2);
      for (let x = 0; x < s; x += 24) {
        const shade = Math.floor(125 + hash2(x, y) * 42);
        ctx.fillStyle = `rgba(${shade}, ${Math.floor(shade * 0.48)}, ${Math.floor(shade * 0.34)}, 0.5)`;
        ctx.fillRect(x + 1, y + 2, 22, 13);
      }
    }
  });

  // 16. Warm Oak Hardwood Flooring for Apartments & Houses
  const hardwoodFloor = createCanvasTex(512, true, 4, 4, (ctx, s) => {
    ctx.fillStyle = '#8b5e3c';
    ctx.fillRect(0, 0, s, s);
    const rows = 8;
    const rh = s / rows;
    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * 128;
      for (let c = -1; c < 3; c++) {
        const shade = Math.floor(110 + hash2(c + r * 11, 201) * 38);
        ctx.fillStyle = `rgb(${shade + 24}, ${shade - 12}, ${shade - 44})`;
        ctx.fillRect(c * 256 + shift + 2, r * rh + 2, 252, rh - 4);
      }
      ctx.fillStyle = 'rgba(38,22,10,0.45)';
      ctx.fillRect(0, r * rh, s, 2);
    }
  });

  // 17. Ceramic Kitchen & Bathroom Tile
  const kitchenTile = createCanvasTex(256, true, 4, 4, (ctx, s) => {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, s, s);
    const step = 64;
    for (let y = 0; y < s; y += step) {
      for (let x = 0; x < s; x += step) {
        const v = Math.floor(225 + hash2(x, y) * 22);
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }
  });

  // 18. Amusement Park Carnival Tent & Ride Canopy Stripes
  const carnivalStripe = createCanvasTex(512, true, 4, 1, (ctx, s) => {
    const stripes = 8;
    const sw = s / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#dc2626' : '#fef9c3';
      ctx.fillRect(i * sw, 0, sw, s);
      ctx.fillStyle = 'rgba(15,23,42,0.12)';
      ctx.fillRect(i * sw, 0, 2, s);
    }
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, s - 32, s, 32);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, s - 36, s, 4);
  });

  // 19. Festive Amusement Park Promenade Hexagonal / Geometric Stone Pavers + Bump
  const parkPaving = createCanvasTex(512, true, 10, 10, (ctx, s) => {
    ctx.fillStyle = '#9a8c7a';
    ctx.fillRect(0, 0, s, s);
    const step = 64;
    for (let row = 0; row < s / step; row++) {
      const shift = (row % 2) * (step / 2);
      for (let col = -1; col < s / step + 1; col++) {
        const px = col * step + shift;
        const py = row * step;
        const accent = (row + col) % 3 === 0;
        const h = hash2(col * 17 + row * 23, 240);
        ctx.fillStyle = accent
          ? `rgb(${Math.floor(218 + h * 26)},${Math.floor(158 + h * 22)},${Math.floor(110 + h * 18)})`
          : `rgb(${Math.floor(228 + h * 20)},${Math.floor(216 + h * 20)},${Math.floor(194 + h * 18)})`;
        ctx.fillRect(px + 2, py + 2, step - 4, step - 4);
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px + 3, py + 3, step - 6, step - 6);
      }
    }
  });

  const parkPavingBump = createCanvasTex(512, false, 10, 10, (ctx, s) => {
    ctx.fillStyle = '#282828';
    ctx.fillRect(0, 0, s, s);
    const step = 64;
    for (let row = 0; row < s / step; row++) {
      const shift = (row % 2) * (step / 2);
      for (let col = -1; col < s / step + 1; col++) {
        const v = Math.floor(190 + hash2(col * 17 + row * 23, 241) * 45);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(col * step + shift + 2, row * step + 2, step - 4, step - 4);
      }
    }
  });

  // 20. Turquoise Ceramic Water-Park Pool Tile
  const poolTile = createCanvasTex(512, true, 8, 8, (ctx, s) => {
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(0, 0, s, s);
    const step = 32;
    for (let y = 0; y < s; y += step) {
      for (let x = 0; x < s; x += step) {
        const seed = hash2(x * 0.3, y * 0.7);
        const r = Math.floor(12 + seed * 24);
        const g = Math.floor(165 + seed * 48);
        const b = Math.floor(210 + seed * 38);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x + 1.5, y + 1.5, step - 3, step - 3);
      }
    }
    // Soft sun caustic sheen rings
    for (let i = 0; i < 45; i++) {
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(
        hash2(i, 250) * s,
        hash2(i, 251) * s,
        14 + hash2(i, 252) * 24,
        8 + hash2(i, 253) * 14,
        hash2(i, 254) * Math.PI,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
  });

  // 21. Glossy Wet Water-Slide Fiberglass Bands (neutral bright pearl base so tint colors stay pure & vibrant)
  const waterSlide = createCanvasTex(256, true, 2, 10, (ctx, s) => {
    const grad = ctx.createLinearGradient(0, 0, s, 0);
    grad.addColorStop(0, '#e2e8f0');
    grad.addColorStop(0.25, '#f8fafc');
    grad.addColorStop(0.5, '#ffffff');
    grad.addColorStop(0.75, '#f8fafc');
    grad.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 32) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillRect(0, y, s, 5);
      ctx.fillStyle = 'rgba(148,163,184,0.18)';
      ctx.fillRect(0, y + 6, s, 2);
    }
  });

  // 22. Crisp Olympic Pool Ceramic Tile with Cobalt Lane Guides
  const olympicPoolTile = createCanvasTex(512, true, 6, 4, (ctx, s) => {
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(0, 0, s, s);
    const step = 32;
    for (let y = 0; y < s; y += step) {
      for (let x = 0; x < s; x += step) {
        const h = hash2(x * 0.4, y * 0.8);
        ctx.fillStyle = `rgb(${Math.floor(215 + h * 28)},${Math.floor(240 + h * 15)},${Math.floor(252)})`;
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
      }
    }
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(0, s * 0.47, s, s * 0.06);
  });

  // 23. Golden Coastal Beach Sand + Ripple Bump
  const sandBeach = createCanvasTex(512, true, 22, 22, (ctx, s) => {
    ctx.fillStyle = '#edd29c';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 4) {
      const wave = Math.sin((y / s) * Math.PI * 16) * 8;
      ctx.fillStyle = `rgba(217, 179, 112, ${0.14 + Math.abs(wave) * 0.01})`;
      ctx.fillRect(0, y, s, 3);
    }
    for (let i = 0; i < 3800; i++) {
      const x = hash2(i, 301) * s;
      const y = hash2(i, 302) * s;
      const v = hash2(i, 303);
      ctx.fillStyle =
        v > 0.65 ? 'rgba(255,248,225,0.45)' : v < 0.25 ? 'rgba(180,140,84,0.35)' : 'rgba(235,205,148,0.4)';
      ctx.fillRect(x, y, 2, 2);
    }
  });

  const sandBump = createCanvasTex(256, false, 22, 22, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y++) {
      const wave = Math.floor(128 + Math.sin((y / s) * Math.PI * 16) * 32);
      ctx.fillStyle = `rgb(${wave},${wave},${wave})`;
      ctx.fillRect(0, y, s, 1);
    }
    for (let i = 0; i < 1400; i++) {
      const x = hash2(i, 311) * s;
      const y = hash2(i, 312) * s;
      const g = Math.floor(95 + hash2(i, 313) * 80);
      ctx.fillStyle = `rgb(${g},${g},${g})`;
      ctx.fillRect(x, y, 2, 2);
    }
  });

  // 24. Boutique Luxury Terrazzo & Marble Floor
  const fashionMarble = createCanvasTex(512, true, 5, 5, (ctx, s) => {
    ctx.fillStyle = '#f8f6f2';
    ctx.fillRect(0, 0, s, s);
    const tile = 128;
    for (let y = 0; y < s; y += tile) {
      for (let x = 0; x < s; x += tile) {
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, tile, tile);
      }
    }
    for (let i = 0; i < 420; i++) {
      const x = hash2(i, 321) * s;
      const y = hash2(i, 322) * s;
      const r = 1.2 + hash2(i, 323) * 2.8;
      ctx.fillStyle =
        i % 3 === 0 ? 'rgba(212,175,55,0.28)' : i % 2 === 0 ? 'rgba(148,163,184,0.32)' : 'rgba(51,65,85,0.2)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  return {
    meadowGrass,
    meadowBump,
    loamSoil,
    loamBump,
    crackedClay,
    crackedBump,
    timberWood,
    timberBump,
    bark,
    barkBump,
    foliage,
    stone,
    stoneBump,
    waterRipple,
    asphalt,
    asphaltBump,
    sidewalk,
    sidewalkBump,
    cobblestone,
    cobblestoneBump,
    plazaMosaic,
    plazaBump,
    limestone,
    limestoneBump,
    copperRoof,
    bronzePatina,
    sunCorona,
    brickFacade,
    brickBump,
    stuccoWall,
    buildingWindows,
    buildingWindowsEmissive,
    curtainGlass,
    curtainGlassBump,
    concretePanel,
    concretePanelBump,
    awningStripe,
    roofTile,
    hardwoodFloor,
    kitchenTile,
    carnivalStripe,
    parkPaving,
    parkPavingBump,
    poolTile,
    waterSlide,
    olympicPoolTile,
    sandBeach,
    sandBump,
    fashionMarble,
    disposables: [
      meadowGrass,
      meadowBump,
      loamSoil,
      loamBump,
      crackedClay,
      crackedBump,
      timberWood,
      timberBump,
      bark,
      barkBump,
      foliage,
      stone,
      stoneBump,
      waterRipple,
      asphalt,
      asphaltBump,
      sidewalk,
      sidewalkBump,
      cobblestone,
      cobblestoneBump,
      plazaMosaic,
      plazaBump,
      limestone,
      limestoneBump,
      copperRoof,
      bronzePatina,
      sunCorona,
      brickFacade,
      brickBump,
      stuccoWall,
      buildingWindows,
      buildingWindowsEmissive,
      curtainGlass,
      curtainGlassBump,
      concretePanel,
      concretePanelBump,
      awningStripe,
      roofTile,
      hardwoodFloor,
      kitchenTile,
      carnivalStripe,
      parkPaving,
      parkPavingBump,
      poolTile,
      waterSlide,
      olympicPoolTile,
      sandBeach,
      sandBump,
      fashionMarble,
    ],
  };
}
