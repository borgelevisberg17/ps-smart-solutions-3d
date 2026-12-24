import * as THREE from 'three';

function createCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return { canvas, ctx };
}

function makeTexture(canvas: HTMLCanvasElement, srgb = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createUltimaBoxTextures() {
  // Front/Back face
  const { canvas: frontC, ctx: f } = createCanvas(512, 512);
  // White base
  f.fillStyle = '#F7F7F5';
  f.fillRect(0, 0, 512, 512);

  // Top golden yellow band
  f.fillStyle = '#F3B700';
  f.fillRect(0, 0, 512, 165);

  // Subtle geometric accent
  f.fillStyle = '#E0A400';
  f.fillRect(0, 155, 512, 12);

  // Dark charcoal strip
  f.fillStyle = '#1E242B';
  f.fillRect(0, 390, 512, 122);

  // Brand text on yellow band
  f.fillStyle = '#1B1F24';
  f.font = '800 44px "Plus Jakarta Sans", sans-serif';
  f.fillText('ULTIMA', 34, 72);
  f.font = '700 32px "Plus Jakarta Sans", sans-serif';
  f.fillText('COPY', 34, 114);

  // A4 badge
  f.fillStyle = '#1B1F24';
  f.fillRect(365, 36, 112, 82);
  f.fillStyle = '#F3B700';
  f.font = '800 46px "Plus Jakarta Sans", sans-serif';
  f.fillText('A4', 388, 92);

  // Center white area specs
  f.fillStyle = '#1E242B';
  f.font = '700 28px "Plus Jakarta Sans", sans-serif';
  f.fillText('80 g/m² · 5 RESMAS', 34, 240);
  f.fillStyle = '#5B6470';
  f.font = '500 20px "Plus Jakarta Sans", sans-serif';
  f.fillText('210 × 297 mm · 2500 Folhas', 34, 276);
  f.fillText('Alta Alvura · Laser & Inkjet', 34, 308);

  // Bottom dark strip details & barcode
  f.fillStyle = '#FFFFFF';
  f.font = '700 22px "Plus Jakarta Sans", sans-serif';
  f.fillText('P & S SMART SOLUTIONS', 34, 442);
  f.fillStyle = '#9CA3AF';
  f.font = '500 16px "Plus Jakarta Sans", sans-serif';
  f.fillText('QUALIDADE PREMIUM', 34, 470);

  // Barcode
  f.fillStyle = '#FFFFFF';
  f.fillRect(345, 412, 132, 74);
  f.fillStyle = '#111827';
  for (let x = 355; x < 466; x += 5) {
    const w = x % 3 === 0 ? 3 : 1.5;
    f.fillRect(x, 420, w, 52);
  }

  // Side face
  const { canvas: sideC, ctx: s } = createCanvas(512, 512);
  s.fillStyle = '#F3B700';
  s.fillRect(0, 0, 512, 512);
  s.fillStyle = '#F7F7F5';
  s.fillRect(28, 170, 456, 220);
  s.fillStyle = '#1B1F24';
  s.font = '800 52px "Plus Jakarta Sans", sans-serif';
  s.fillText('ULTIMA COPY', 50, 96);
  s.font = '700 34px "Plus Jakarta Sans", sans-serif';
  s.fillText('A4 · 80g/m²', 60, 260);
  s.fillStyle = '#4B5563';
  s.font = '600 24px "Plus Jakarta Sans", sans-serif';
  s.fillText('5 × 500 FOLHAS', 60, 310);

  // Top face (with realistic packing tape seam)
  const { canvas: topC, ctx: t } = createCanvas(512, 512);
  t.fillStyle = '#F4F4F0';
  t.fillRect(0, 0, 512, 512);
  // Subtle box flap line
  t.strokeStyle = '#D5D5CE';
  t.lineWidth = 3;
  t.beginPath();
  t.moveTo(0, 256);
  t.lineTo(512, 256);
  t.stroke();
  // Translucent tape strip across top
  t.fillStyle = 'rgba(229, 184, 91, 0.35)';
  t.fillRect(0, 222, 512, 68);
  // Yellow corner accents
  t.fillStyle = '#F3B700';
  t.fillRect(0, 0, 512, 46);
  t.fillRect(0, 466, 512, 46);

  return {
    front: makeTexture(frontC),
    side: makeTexture(sideC),
    top: makeTexture(topC),
  };
}

export function createUltimaReamTexture() {
  const { canvas, ctx } = createCanvas(512, 512);
  ctx.fillStyle = '#F3B700';
  ctx.fillRect(0, 0, 512, 512);

  // White wrapper center band
  ctx.fillStyle = '#FAFAF8';
  ctx.fillRect(0, 140, 512, 230);

  ctx.fillStyle = '#1B1F24';
  ctx.font = '800 48px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ULTIMA', 44, 88);
  ctx.font = '800 54px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('COPY', 44, 225);

  ctx.fillStyle = '#F3B700';
  ctx.fillRect(350, 175, 118, 92);
  ctx.fillStyle = '#1B1F24';
  ctx.font = '800 48px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('A4', 378, 238);

  ctx.fillStyle = '#374151';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('80 g/m² · 500 SHEETS', 44, 315);

  return makeTexture(canvas);
}

export function createA1OneBoxTextures() {
  // Front/Back face (red lid top, white lower box with A1One logo & barcode)
  const { canvas: frontC, ctx: f } = createCanvas(512, 512);
  f.fillStyle = '#F7F7F7';
  f.fillRect(0, 0, 512, 512);

  // Red lid band at top
  f.fillStyle = '#D61F26';
  f.fillRect(0, 0, 512, 165);
  f.fillStyle = '#E59A24';
  f.fillRect(0, 152, 512, 13);

  // A1One logo on red lid
  f.fillStyle = '#FFFFFF';
  f.font = '800 54px "Inter", sans-serif';
  f.fillText('a1ne', 34, 94);
  f.font = '500 18px "Inter", sans-serif';
  f.fillText('multi purpose quality paper', 34, 128);

  // Red A1One print on white lower box
  f.fillStyle = '#D61F26';
  f.font = '800 74px "Inter", sans-serif';
  f.fillText('a1ne', 44, 330);

  // Barcode on right
  f.fillStyle = '#FFFFFF';
  f.fillRect(350, 340, 124, 96);
  f.fillStyle = '#111827';
  for (let x = 360; x < 464; x += 5) {
    f.fillRect(x, 352, x % 3 === 0 ? 3 : 1.5, 68);
  }

  // Side face
  const { canvas: sideC, ctx: s } = createCanvas(512, 512);
  s.fillStyle = '#F7F7F7';
  s.fillRect(0, 0, 512, 512);
  s.fillStyle = '#D61F26';
  s.fillRect(0, 0, 512, 165);
  s.fillStyle = '#FFFFFF';
  s.font = '800 48px "Inter", sans-serif';
  s.fillText('a1ne · 80g', 40, 96);
  s.fillStyle = '#D61F26';
  s.font = '800 58px "Inter", sans-serif';
  s.fillText('a1ne', 48, 320);

  // Top face (red lid)
  const { canvas: topC, ctx: t } = createCanvas(512, 512);
  t.fillStyle = '#D61F26';
  t.fillRect(0, 0, 512, 512);
  t.fillStyle = '#E59A24';
  t.fillRect(0, 360, 512, 22);
  t.fillStyle = '#FFFFFF';
  t.font = '800 84px "Inter", sans-serif';
  t.fillText('a1ne', 48, 220);
  t.font = '500 26px "Inter", sans-serif';
  t.fillText('500 SHEETS · A4 · 80gsm', 48, 276);

  return {
    front: makeTexture(frontC),
    side: makeTexture(sideC),
    top: makeTexture(topC),
  };
}

export function createA1OneReamTexture() {
  const { canvas, ctx } = createCanvas(512, 512);
  ctx.fillStyle = '#D61F26';
  ctx.fillRect(0, 0, 512, 512);

  // Curved golden-orange wave
  ctx.strokeStyle = '#E89B25';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(0, 290);
  ctx.quadraticCurveTo(256, 360, 512, 265);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 108px "Inter", sans-serif';
  ctx.fillText('a1ne', 42, 195);
  ctx.font = '500 22px "Inter", sans-serif';
  ctx.fillText('multi purpose quality paper', 160, 232);

  ctx.font = '800 42px "Inter", sans-serif';
  ctx.fillText('A4 · 80gsm', 44, 430);
  ctx.font = '600 20px "Inter", sans-serif';
  ctx.fillText('500 SHEETS · LASER · INKJET', 44, 466);

  return makeTexture(canvas);
}

export function createThermalFaturaBoxTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(512, 320);
  ctx.fillStyle = '#F5F6F8';
  ctx.fillRect(0, 0, 512, 320);

  // Top and bottom royal-blue bands matching image 2
  ctx.fillStyle = '#1565C0';
  ctx.fillRect(0, 0, 512, 46);
  ctx.fillRect(0, 274, 512, 46);

  ctx.fillStyle = '#111827';
  ctx.textAlign = 'center';
  ctx.font = '800 28px "Inter", sans-serif';
  ctx.fillText('THERMAL PAPER ROLLS', 256, 128);
  ctx.font = '600 26px "Inter", sans-serif';
  ctx.fillText('80X70MM', 256, 180);
  ctx.fillText('50 ROLLS/BOX', 256, 228);

  return makeTexture(canvas);
}

export function createTPABoxTextures() {
  // Top/Front face matching image 3 & 5 (green stripes + 3-roll diagram + 100 Rolls 57mm)
  const { canvas: frontC, ctx: f } = createCanvas(512, 512);
  f.fillStyle = '#F4F5F6';
  f.fillRect(0, 0, 512, 512);

  // Green bottom band
  f.fillStyle = '#15803D';
  f.fillRect(0, 446, 512, 66);

  f.fillStyle = '#111827';
  f.font = '800 34px "Inter", sans-serif';
  f.fillText('THERMAL', 34, 74);
  f.fillStyle = '#15803D';
  f.font = '800 34px "Inter", sans-serif';
  f.fillText('PAPER ROLL', 34, 114);

  // Checkmarks list
  f.fillStyle = '#1F2937';
  f.font = '600 18px "Inter", sans-serif';
  f.fillText('☑ TOP QUALITY', 34, 164);
  f.fillText('☑ EASY TO PRINT', 34, 194);
  f.fillText('☑ LONG SHELF TIME', 34, 224);

  // 3-roll green outline illustration
  f.strokeStyle = '#15803D';
  f.lineWidth = 4;
  f.strokeRect(44, 265, 96, 86);
  f.strokeRect(140, 265, 96, 86);
  f.strokeRect(92, 340, 96, 86);

  // 100 Rolls 57mm badge
  f.fillStyle = '#111827';
  f.font = '800 50px "Inter", sans-serif';
  f.fillText('100', 290, 345);
  f.font = '700 22px "Inter", sans-serif';
  f.fillText('Rolls', 385, 345);
  f.fillText('57mm', 310, 380);

  // Side face with specs table
  const { canvas: sideC, ctx: s } = createCanvas(512, 512);
  s.fillStyle = '#ECEEEF';
  s.fillRect(0, 0, 512, 512);
  s.fillStyle = '#15803D';
  s.fillRect(40, 140, 432, 160);
  s.fillStyle = '#FFFFFF';
  s.font = '700 24px "Inter", sans-serif';
  s.fillText('Size: 57mm × 40mm', 66, 200);
  s.fillText('Quantity: 100 Rolls', 66, 248);

  return {
    front: makeTexture(frontC),
    side: makeTexture(sideC),
  };
}

export function createDuraFitaColaBoxTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(512, 384);
  // Natural kraft cardboard
  ctx.fillStyle = '#C49A6C';
  ctx.fillRect(0, 0, 512, 384);

  // Subtle cardboard grain
  ctx.strokeStyle = 'rgba(90, 58, 28, 0.08)';
  for (let y = 0; y < 384; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // DURA swoosh & brand
  ctx.fillStyle = '#1F2937';
  ctx.textAlign = 'center';
  ctx.font = '800 58px "Inter", sans-serif';
  ctx.fillText('DURA', 256, 124);

  ctx.strokeStyle = '#B91C1C';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(256, 118, 72, 0.2, Math.PI - 0.3);
  ctx.stroke();

  ctx.fillStyle = '#1F2937';
  ctx.font = '700 34px "Inter", sans-serif';
  ctx.fillText('Fita cola', 256, 205);

  ctx.font = '600 22px "Inter", sans-serif';
  ctx.fillText('50m × 72 unidades', 256, 250);

  ctx.font = '600 18px "Inter", sans-serif';
  ctx.fillText('Fabricado pela MARTI ANG em Angola', 256, 326);

  return makeTexture(canvas);
}

export function createPaperRollEndTexture(isTape = false): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(512, 512);
  const cx = 256;
  const cy = 256;

  ctx.fillStyle = isTape ? '#DFAA3B' : '#F4F5F7';
  ctx.fillRect(0, 0, 512, 512);

  // Concentric paper/tape layer rings
  for (let r = 82; r < 252; r += 3.5) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    if (isTape) {
      ctx.strokeStyle = r % 7 < 3.5 ? 'rgba(180, 120, 20, 0.28)' : 'rgba(255, 225, 140, 0.22)';
    } else {
      ctx.strokeStyle = r % 7 < 3.5 ? 'rgba(185, 192, 204, 0.35)' : 'rgba(255, 255, 255, 0.5)';
    }
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  return makeTexture(canvas);
}

export function createCardboardCoreTexture(withBranding = false): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(512, 256);
  ctx.fillStyle = withBranding ? '#EFECE6' : '#A87C4F';
  ctx.fillRect(0, 0, 512, 256);

  if (withBranding) {
    // Subtle inner tape core branding
    ctx.fillStyle = '#081B5B';
    ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
    for (let x = 20; x < 480; x += 160) {
      ctx.fillText('P & S', x, 110);
      ctx.fillStyle = '#2563EB';
      ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('SMART', x, 145);
      ctx.fillStyle = '#081B5B';
      ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
    }
  } else {
    // Spiral kraft cardboard lines
    ctx.strokeStyle = 'rgba(110, 74, 40, 0.35)';
    ctx.lineWidth = 4;
    for (let x = -128; x < 640; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 128, 256);
      ctx.stroke();
    }
  }

  return makeTexture(canvas);
}
