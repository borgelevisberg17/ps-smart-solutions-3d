import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { POSPrinterRig } from './posPrinter';

function createTPAScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, '#061547');
  grad.addColorStop(1, '#0D2B7A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 384);

  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  ctx.fillRect(0, 0, 512, 46);
  ctx.fillStyle = '#93C5FD';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MULTICAIXA · TPA', 24, 30);
  ctx.fillStyle = '#4ADE80';
  ctx.textAlign = 'right';
  ctx.fillText('4G ●', 488, 30);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('P & S SMART SOLUTIONS', 256, 118);

  ctx.fillStyle = '#BFDBFE';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('COMPRA · PAGAMENTO', 256, 162);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 54px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('14.000 Kz', 256, 238);

  ctx.fillStyle = '#16A34A';
  ctx.beginPath();
  ctx.roundRect(126, 276, 260, 54, 27);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('APROVADO ✓', 256, 311);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createKeycapTexture(label: string, bg = '#272D38', fg = '#F8FAFC'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 128, 64);

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(label, 64, 34);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createNFCLidTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#151922';
  ctx.fillRect(0, 0, 256, 192);

  // Subtle contactless NFC waves
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 4;
  for (let r = 16; r <= 44; r += 12) {
    ctx.beginPath();
    ctx.arc(118, 96, r, -0.65, 0.65);
    ctx.stroke();
  }
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MULTICAIXA', 64, 154);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTPAReceiptTexture(sizeLabel = '57mm × 40mm'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 420;
  canvas.height = 840;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 420, 840);

  ctx.fillStyle = '#081B5B';
  ctx.textAlign = 'center';
  ctx.font = '800 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MULTICAIXA', 210, 64);
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('COMPROVATIVO TPA', 210, 96);

  ctx.fillStyle = '#334155';
  ctx.font = '600 17px monospace';
  ctx.fillText('P & S SMART SOLUTIONS', 210, 140);
  ctx.fillText('Cacuaco, Luanda · Angola', 210, 166);

  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(28, 194);
  ctx.lineTo(392, 194);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.font = '600 18px monospace';
  const rows = [
    ['TERMINAL:', 'TPA-009281'],
    ['CARTÃO:', '**** 4821'],
    ['OPERAÇÃO:', 'COMPRA'],
    ['ESTADO:', 'APROVADO'],
    ['ROLO:', sizeLabel],
  ];
  let y = 236;
  for (const [k, v] of rows) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#475569';
    ctx.fillText(k, 28, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#0F172A';
    ctx.fillText(v, 392, y);
    y += 38;
  }

  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(28, 434);
  ctx.lineTo(392, 434);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'left';
  ctx.font = '800 26px monospace';
  ctx.fillStyle = '#081B5B';
  ctx.fillText('MONTANTE:', 28, 486);
  ctx.textAlign = 'right';
  ctx.fillText('14.000 Kz', 392, 486);

  ctx.fillStyle = '#0F172A';
  for (let x = 60; x < 360; x += 6) {
    ctx.fillRect(x, 548, x % 4 === 0 ? 3.5 : 1.5, 76);
  }

  ctx.textAlign = 'center';
  ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#081B5B';
  ctx.fillText('PROCESSADO POR EMIS', 210, 676);
  ctx.font = '500 15px monospace';
  ctx.fillStyle = '#64748B';
  ctx.fillText('Obrigado pela preferência', 210, 706);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Builds an authentic Ingenico Move/5000 Multicaixa TPA Terminal
 * oriented cleanly toward the viewer (+Z) on a compact angled dock.
 */
export function createTPATerminal3D(): POSPrinterRig {
  const root = new THREE.Group();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e2430,
    roughness: 0.44,
    metalness: 0.08,
    clearcoat: 0.22,
    clearcoatRoughness: 0.35,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x0e1117,
    roughness: 0.72,
  });

  const glossyScreenBezelMat = new THREE.MeshPhysicalMaterial({
    color: 0x080a0f,
    roughness: 0.12,
    clearcoat: 0.95,
  });

  // 1. Compact rear-tucked charging dock on the floor
  const cradleBase = new THREE.Mesh(
    new RoundedBoxGeometry(0.66, 0.1, 0.64, 4, 0.03),
    darkTrimMat
  );
  cradleBase.position.set(0, 0.05, -0.06);
  cradleBase.castShadow = true;
  cradleBase.receiveShadow = true;
  root.add(cradleBase);

  // Tilted ergonomic terminal assembly: POSITIVE rotation.x (+0.68) tilts +Y face TOWARD camera (+Z)!
  const terminalTilt = new THREE.Group();
  terminalTilt.position.set(0, 0.56, 0.04);
  terminalTilt.rotation.x = 0.68;
  root.add(terminalTilt);

  // Lower ergonomic handheld body (width: 0.68, thickness: 0.22, length: 1.44)
  const mainBody = new THREE.Mesh(
    new RoundedBoxGeometry(0.68, 0.22, 1.44, 5, 0.06),
    bodyMat
  );
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  terminalTilt.add(mainBody);

  // Upper rounded thermal printer roll compartment hump (at top -Z)
  const printerHead = new THREE.Mesh(
    new RoundedBoxGeometry(0.66, 0.2, 0.52, 5, 0.07),
    bodyMat
  );
  printerHead.position.set(0, 0.11, -0.44);
  printerHead.castShadow = true;
  terminalTilt.add(printerHead);

  // Hinged smoked paper lid with NFC icon
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.21, -0.68);
  terminalTilt.add(lidPivot);

  const nfcTex = createNFCLidTexture();
  const lidMat = new THREE.MeshPhysicalMaterial({
    map: nfcTex,
    roughness: 0.2,
    clearcoat: 0.85,
  });
  const tpaLid = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.05, 0.42, 4, 0.02), lidMat);
  tpaLid.position.set(0, 0, 0.22);
  tpaLid.castShadow = true;
  lidPivot.add(tpaLid);

  // Recessed 3.5" Color LCD Screen
  const screenBezel = new THREE.Mesh(
    new RoundedBoxGeometry(0.58, 0.025, 0.48, 3, 0.018),
    glossyScreenBezelMat
  );
  screenBezel.position.set(0, 0.105, -0.02);
  terminalTilt.add(screenBezel);

  const screenTex = createTPAScreenTexture();
  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.52, 0.39),
    new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.38,
      roughness: 0.15,
    })
  );
  screenMesh.rotation.x = -Math.PI / 2;
  screenMesh.position.set(0, 0.12, -0.02);
  terminalTilt.add(screenMesh);

  // Physical 15-key tactile keypad with printed numbers & symbols
  const keyGeo = new RoundedBoxGeometry(0.138, 0.026, 0.072, 2, 0.01);
  const numLabels = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['*', '0', '#'],
  ];

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const kTex = createKeycapTexture(numLabels[row][col]);
      const keyMat = new THREE.MeshStandardMaterial({ map: kTex, roughness: 0.38 });
      const key = new THREE.Mesh(keyGeo, keyMat);
      key.position.set(-0.17 + col * 0.17, 0.115, 0.28 + row * 0.088);
      terminalTilt.add(key);
    }
  }

  // Bottom action keys: Red Cancel, Yellow Clear, Green Confirm/Print
  const redKey = new THREE.Mesh(
    keyGeo,
    new THREE.MeshStandardMaterial({
      map: createKeycapTexture('✕', '#DC2626', '#FFFFFF'),
      roughness: 0.3,
    })
  );
  redKey.position.set(-0.17, 0.118, 0.635);
  terminalTilt.add(redKey);

  const yellowKey = new THREE.Mesh(
    keyGeo,
    new THREE.MeshStandardMaterial({
      map: createKeycapTexture('◀', '#EAB308', '#111827'),
      roughness: 0.3,
    })
  );
  yellowKey.position.set(0, 0.118, 0.635);
  terminalTilt.add(yellowKey);

  const greenButton = new THREE.Mesh(
    new RoundedBoxGeometry(0.145, 0.03, 0.078, 2, 0.012),
    new THREE.MeshPhysicalMaterial({
      map: createKeycapTexture('●', '#16A34A', '#FFFFFF'),
      emissive: 0x15803d,
      emissiveIntensity: 0.45,
      roughness: 0.22,
      clearcoat: 0.85,
    })
  );
  greenButton.name = 'POS_GREEN_PRINT_BUTTON';
  greenButton.position.set(0.17, 0.12, 0.635);
  terminalTilt.add(greenButton);

  // Smart-card chip reader slot at the bottom front edge (+Z)
  const chipSlot = new THREE.Mesh(
    new RoundedBoxGeometry(0.36, 0.024, 0.04, 2, 0.006),
    darkTrimMat
  );
  chipSlot.position.set(0, -0.02, 0.72);
  terminalTilt.add(chipSlot);

  // Status LED above screen
  const statusLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.014, 12, 12),
    new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.5,
    })
  );
  statusLed.position.set(-0.24, 0.122, -0.22);
  terminalTilt.add(statusLed);

  // 57mm TPA Receipt emerging cleanly from the top slot
  const receiptPivot = new THREE.Group();
  receiptPivot.position.set(0, 0.23, -0.22);
  receiptPivot.rotation.x = -0.35;
  terminalTilt.add(receiptPivot);

  const receiptTex = createTPAReceiptTexture();
  const receiptHeight = 0.84;
  const receiptGeo = new THREE.PlaneGeometry(0.46, receiptHeight, 1, 20);
  receiptGeo.translate(0, receiptHeight / 2, 0);

  const pos = receiptGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const py = pos.getY(i);
    const t = Math.max(0, Math.min(1, py / receiptHeight));
    pos.setZ(i, Math.pow(t, 1.6) * 0.26);
  }
  receiptGeo.computeVertexNormals();

  const receiptMat = new THREE.MeshPhysicalMaterial({
    map: receiptTex,
    roughness: 0.42,
    side: THREE.DoubleSide,
  });

  const receiptMesh = new THREE.Mesh(receiptGeo, receiptMat);
  receiptMesh.name = 'PRINTED_RECEIPT_PAPER';
  receiptMesh.castShadow = true;
  receiptMesh.visible = false;
  receiptPivot.add(receiptMesh);

  return {
    root,
    lidPivot,
    greenButton,
    statusLed,
    receiptPivot,
    receiptMesh,
    setReceiptTexture: () => {},
    setPrintProgress: (t: number) => {
      const clamped = Math.max(0, Math.min(1, t));
      receiptMesh.visible = clamped > 0.01;
      receiptMesh.scale.set(1, Math.max(0.01, clamped), Math.max(0.1, clamped));
    },
    setLidOpen: (openAmount: number) => {
      lidPivot.rotation.x = -openAmount * 1.15;
    },
  };
}
