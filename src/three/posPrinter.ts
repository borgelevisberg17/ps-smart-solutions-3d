import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export interface POSPrinterRig {
  root: THREE.Group;
  lidPivot: THREE.Group;
  greenButton: THREE.Mesh;
  statusLed: THREE.Mesh;
  receiptPivot: THREE.Group;
  receiptMesh: THREE.Mesh;
  setReceiptTexture: (sizeLabel: string) => void;
  setReceiptSize?: (sizeId: string, sizeLabel: string) => void;
  setPrintProgress: (t: number) => void;
  setLidOpen: (openAmount: number) => void;
}

function createPlasticNoiseBump(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 122 + Math.floor(Math.random() * 20);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

function createEpsonDashboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#181C24';
  ctx.fillRect(0, 0, 512, 128);

  // Subtle top silver hairline
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, 0, 512, 3);

  // Brand & model silkscreen
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('P & S', 26, 54);
  ctx.fillStyle = '#60A5FA';
  ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('TM-T88 · THERMAL', 26, 76);

  // Micro LED labels
  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('POWER', 210, 94);
  ctx.fillText('ERROR', 268, 94);
  ctx.fillText('PAPER', 326, 94);

  // Feed / Print label
  ctx.fillStyle = '#86EFAC';
  ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('IMPRIMIR', 432, 98);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createReceiptTexture(sizeLabel: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 512, 1024);

  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, 'rgba(0,0,0,0.035)');
  grad.addColorStop(0.06, 'rgba(0,0,0,0)');
  grad.addColorStop(0.94, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.035)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);

  ctx.fillStyle = '#081B5B';
  ctx.textAlign = 'center';
  ctx.font = '800 54px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('P & S', 256, 86);
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SMART SOLUTIONS', 256, 118);

  ctx.fillStyle = '#334155';
  ctx.font = '500 18px "Plus Jakarta Sans", monospace';
  ctx.fillText('Rua Casas Gémeas, Cacuaco, Luanda', 256, 156);
  ctx.fillText('Tel: 937 463 310 | 957 897 892', 256, 184);

  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(36, 214);
  ctx.lineTo(476, 214);
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 26px monospace';
  ctx.fillText('FATURA / RECIBO #00482', 256, 252);
  ctx.fillStyle = '#2563EB';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`PAPEL TÉRMICO: ${sizeLabel.toUpperCase()}`, 256, 274);

  ctx.beginPath();
  ctx.moveTo(36, 290);
  ctx.lineTo(476, 290);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'left';
  ctx.font = '700 21px monospace';
  ctx.fillStyle = '#0F172A';
  ctx.fillText('QTD  DESCRIÇÃO', 36, 326);
  ctx.textAlign = 'right';
  ctx.fillText('TOTAL', 476, 326);

  const items = [
    ['1x', `Rolo Fatura (${sizeLabel})`, '30.000 Kz'],
    ['2x', 'Papel A4 Ultima Copy', '37.000 Kz'],
    ['1x', 'Rolo de TPA 57x40', '14.000 Kz'],
  ];

  let y = 374;
  ctx.font = '500 20px monospace';
  for (const [qty, desc, price] of items) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1E293B';
    ctx.fillText(`${qty}  ${desc}`, 36, y);
    ctx.textAlign = 'right';
    ctx.fillText(price, 476, y);
    y += 44;
  }

  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(36, 530);
  ctx.lineTo(476, 530);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'left';
  ctx.font = '800 30px monospace';
  ctx.fillStyle = '#081B5B';
  ctx.fillText('TOTAL GERAL:', 36, 586);
  ctx.textAlign = 'right';
  ctx.fillText('81.000 Kz', 476, 586);

  ctx.textAlign = 'left';
  ctx.font = '500 19px monospace';
  ctx.fillStyle = '#475569';
  ctx.fillText('Pagamento: Multicaixa / TPA', 36, 632);
  ctx.fillText('Estado: PAGO · AGT Certificado', 36, 662);

  ctx.fillStyle = '#0F172A';
  for (let x = 96; x < 416; x += 6) {
    const w = x % 4 === 0 ? 4 : 2;
    ctx.fillRect(x, 725, w, 96);
  }

  ctx.textAlign = 'center';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#081B5B';
  ctx.fillText('Obrigado pela preferência!', 256, 874);
  ctx.font = '500 16px monospace';
  ctx.fillStyle = '#64748B';
  ctx.fillText('Impressão Térmica Alta Definição', 256, 906);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds an authentic Epson TM-T88VI proportioned thermal receipt printer:
 * Width: 1.05 (~145mm), Depth: 1.40 (~195mm), Height: 1.06 (~148mm)
 */
export function createPOSPrinter3D(initialSizeLabel = '80mm × 80m'): POSPrinterRig {
  const root = new THREE.Group();

  const bumpTex = createPlasticNoiseBump();
  // Epson Black (EBCK) matte textured ABS
  const absMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b1f26,
    roughness: 0.48,
    metalness: 0.06,
    bumpMap: bumpTex,
    bumpScale: 0.003,
    clearcoat: 0.14,
    clearcoatRoughness: 0.45,
  });

  const darkRecessMat = new THREE.MeshStandardMaterial({
    color: 0x0b0d11,
    roughness: 0.72,
    metalness: 0.05,
  });

  const brushedMetalMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.28,
    metalness: 0.84,
  });

  // 1. Unified Epson TM-T88VI contoured lower chassis (side profile extruded across X = 1.02)
  // Coordinates in YZ plane (x_shape = z, y_shape = y):
  // Rear at z = -0.68, Front at z = +0.68, Height up to 0.96
  const bodyProfile = new THREE.Shape();
  bodyProfile.moveTo(-0.66, 0.03);
  bodyProfile.lineTo(0.64, 0.03);
  bodyProfile.quadraticCurveTo(0.69, 0.03, 0.69, 0.10);
  bodyProfile.lineTo(0.69, 0.64); // vertical front face
  bodyProfile.quadraticCurveTo(0.69, 0.72, 0.62, 0.76);
  bodyProfile.lineTo(0.36, 0.88); // sloped front-top fascia
  bodyProfile.lineTo(0.36, 0.72); // drops into paper exit throat
  bodyProfile.lineTo(-0.44, 0.72); // paper bay floor
  bodyProfile.lineTo(-0.44, 0.94); // rear upper shoulder
  bodyProfile.lineTo(-0.62, 0.94);
  bodyProfile.quadraticCurveTo(-0.69, 0.94, -0.69, 0.86);
  bodyProfile.lineTo(-0.69, 0.10);
  bodyProfile.quadraticCurveTo(-0.69, 0.03, -0.66, 0.03);

  const chassisGeo = new THREE.ExtrudeGeometry(bodyProfile, {
    depth: 0.98,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.035,
  });
  chassisGeo.rotateY(-Math.PI / 2);
  chassisGeo.translate(0.49, 0, 0);

  const chassisMesh = new THREE.Mesh(chassisGeo, absMat);
  chassisMesh.castShadow = true;
  chassisMesh.receiveShadow = true;
  root.add(chassisMesh);

  // Dark internal paper bay & recessed rear cable cavity
  const bayMesh = new THREE.Mesh(new RoundedBoxGeometry(0.82, 0.36, 0.68, 3, 0.03), darkRecessMat);
  bayMesh.position.set(0, 0.56, -0.04);
  root.add(bayMesh);

  const rearPortRecess = new THREE.Mesh(
    new RoundedBoxGeometry(0.72, 0.28, 0.12, 2, 0.02),
    darkRecessMat
  );
  rearPortRecess.position.set(0, 0.22, -0.67);
  root.add(rearPortRecess);

  // Rubber feet
  const footGeo = new THREE.CylinderGeometry(0.065, 0.075, 0.03, 18);
  [
    [-0.38, 0.015, -0.52],
    [0.38, 0.015, -0.52],
    [-0.38, 0.015, 0.52],
    [0.38, 0.015, 0.52],
  ].forEach(([fx, fy, fz]) => {
    const foot = new THREE.Mesh(footGeo, darkRecessMat);
    foot.position.set(fx, fy, fz);
    root.add(foot);
  });

  // Side recessed grip / ventilation grooves
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const groove = new THREE.Mesh(
        new RoundedBoxGeometry(0.018, 0.016, 0.38, 2, 0.006),
        darkRecessMat
      );
      groove.position.set(side * 0.52, 0.2 + i * 0.048, -0.18);
      root.add(groove);
    }
  }

  // 2. Sloped Front Dashboard Plate (POWER, ERROR, PAPER, IMPRIMIR)
  const dashTex = createEpsonDashboardTexture();
  const dashMat = new THREE.MeshStandardMaterial({
    map: dashTex,
    roughness: 0.28,
    metalness: 0.08,
  });
  const dashPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.22), dashMat);
  dashPlane.position.set(0, 0.855, 0.525);
  dashPlane.rotation.x = -Math.PI / 2 + 0.42;
  root.add(dashPlane);

  // 3 Micro LEDs flush on dashboard
  const ledGeo = new THREE.SphereGeometry(0.013, 14, 14);
  const statusLed = new THREE.Mesh(
    ledGeo,
    new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.6,
    })
  );
  statusLed.position.set(-0.085, 0.865, 0.515);
  root.add(statusLed);

  const errLed = new THREE.Mesh(
    ledGeo,
    new THREE.MeshStandardMaterial({ color: 0x3b1818, roughness: 0.4 })
  );
  errLed.position.set(0.02, 0.865, 0.515);
  root.add(errLed);

  const paperLed = new THREE.Mesh(
    ledGeo,
    new THREE.MeshStandardMaterial({ color: 0x382e14, roughness: 0.4 })
  );
  paperLed.position.set(0.125, 0.865, 0.515);
  root.add(paperLed);

  // Tactile Green Feed/Print Button flush in dashboard bezel
  const btnBezel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.06, 0.018, 28),
    darkRecessMat
  );
  btnBezel.position.set(0.315, 0.855, 0.52);
  btnBezel.rotation.x = 0.42;
  root.add(btnBezel);

  const greenButton = new THREE.Mesh(
    new THREE.CylinderGeometry(0.046, 0.048, 0.024, 28),
    new THREE.MeshPhysicalMaterial({
      color: 0x16a34a,
      emissive: 0x15803d,
      emissiveIntensity: 0.5,
      roughness: 0.22,
      clearcoat: 0.85,
    })
  );
  greenButton.name = 'POS_GREEN_PRINT_BUTTON';
  greenButton.position.set(0.315, 0.865, 0.524);
  greenButton.rotation.x = 0.42;
  root.add(greenButton);

  // 3. Flush Hinged Top Clamshell Lid (sits seamlessly flush between rear shoulder & paper exit slot!)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.94, -0.42);
  root.add(lidPivot);

  const lidProfile = new THREE.Shape();
  lidProfile.moveTo(0, 0);
  lidProfile.lineTo(0.75, 0);
  lidProfile.lineTo(0.76, -0.06);
  lidProfile.lineTo(0.0, -0.06);
  lidProfile.closePath();

  const lidGeo = new RoundedBoxGeometry(0.96, 0.08, 0.76, 4, 0.022);
  const lidMesh = new THREE.Mesh(lidGeo, absMat);
  lidMesh.position.set(0, -0.01, 0.38);
  lidMesh.castShadow = true;
  lidMesh.receiveShadow = true;
  lidPivot.add(lidMesh);

  // Flush silver lid-release lever on right side (classic Epson TM-T88 lever)
  const lever = new THREE.Mesh(
    new RoundedBoxGeometry(0.04, 0.055, 0.14, 2, 0.01),
    brushedMetalMat
  );
  lever.position.set(0.49, -0.01, 0.62);
  lidPivot.add(lever);

  // Dark paper-exit slot & serrated cutter bar right between lid front (z = 0.34) and dashboard (z = 0.36)
  const slotDark = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.04, 0.04), darkRecessMat);
  slotDark.position.set(0, 0.885, 0.355);
  root.add(slotDark);

  const cutterBar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.012, 0.012), brushedMetalMat);
  cutterBar.position.set(0, 0.905, 0.365);
  root.add(cutterBar);

  // 4. Printed Receipt Paper emerging cleanly from the recessed slot at (0, 0.89, 0.355)
  const receiptPivot = new THREE.Group();
  receiptPivot.position.set(0, 0.89, 0.355);
  root.add(receiptPivot);

  const receiptTex = createReceiptTexture(initialSizeLabel);
  const receiptHeight = 0.98;
  const receiptGeo = new THREE.PlaneGeometry(0.66, receiptHeight, 1, 24);
  receiptGeo.translate(0, receiptHeight / 2, 0);

  const pos = receiptGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const py = pos.getY(i);
    const t = Math.max(0, Math.min(1, py / receiptHeight));
    const zCurve = Math.pow(t, 1.65) * 0.42;
    pos.setZ(i, zCurve);
  }
  receiptGeo.computeVertexNormals();

  const receiptMat = new THREE.MeshPhysicalMaterial({
    map: receiptTex,
    roughness: 0.42,
    side: THREE.DoubleSide,
    clearcoat: 0.06,
  });

  const receiptMesh = new THREE.Mesh(receiptGeo, receiptMat);
  receiptMesh.name = 'PRINTED_RECEIPT_PAPER';
  receiptMesh.castShadow = true;
  receiptMesh.receiveShadow = true;
  receiptMesh.visible = false;
  receiptPivot.add(receiptMesh);

  let sizeScaleX = 1.0;
  let sizeScaleY = 1.12;
  let lastProgress = 0;

  const applyReceiptTransform = () => {
    const clamped = Math.max(0, Math.min(1, lastProgress));
    receiptMesh.visible = clamped > 0.01;
    receiptMesh.scale.set(
      sizeScaleX,
      Math.max(0.01, clamped * sizeScaleY),
      Math.max(0.1, clamped)
    );
  };

  return {
    root,
    lidPivot,
    greenButton,
    statusLed,
    receiptPivot,
    receiptMesh,
    setReceiptTexture: (sizeLabel: string) => {
      const oldMap = receiptMat.map;
      receiptMat.map = createReceiptTexture(sizeLabel);
      receiptMat.needsUpdate = true;
      oldMap?.dispose();
    },
    setReceiptSize: (sizeId: string, sizeLabel: string) => {
      if (sizeId === '80x80') {
        sizeScaleX = 1.0;
        sizeScaleY = 1.12;
      } else if (sizeId === '80x60') {
        sizeScaleX = 1.0;
        sizeScaleY = 0.90;
      } else {
        // 57mm x 40m: noticeably narrower (57/80 = 0.7125) and shorter
        sizeScaleX = 0.71;
        sizeScaleY = 0.74;
      }
      const oldMap = receiptMat.map;
      receiptMat.map = createReceiptTexture(sizeLabel);
      receiptMat.needsUpdate = true;
      oldMap?.dispose();
      applyReceiptTransform();
    },
    setPrintProgress: (t: number) => {
      lastProgress = t;
      applyReceiptTransform();
    },
    setLidOpen: (openAmount: number) => {
      lidPivot.rotation.x = -openAmount * 1.18;
    },
  };
}
