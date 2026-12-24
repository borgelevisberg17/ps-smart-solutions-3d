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
