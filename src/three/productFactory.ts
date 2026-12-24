import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import {
  createA1OneBoxTextures,
  createA1OneReamTexture,
  createCardboardCoreTexture,
  createDuraFitaColaBoxTexture,
  createPaperRollEndTexture,
  createThermalFaturaBoxTexture,
  createTPABoxTextures,
  createUltimaBoxTextures,
  createUltimaReamTexture,
} from './textures';
import type { ProductItem } from '../data/products';

export interface PhysicsPart {
  mesh: THREE.Object3D;
  body: CANNON.Body;
  baseScale?: THREE.Vector3;
}

/**
 * Creates a realistic hollow cylinder (roll) with a true 3D inner hole.
 */
function createHollowRollGroup(options: {
  outerRadius: number;
  innerRadius: number;
  width: number;
  outerMat: THREE.Material;
  endMat: THREE.Material;
  coreMat: THREE.Material;
}): THREE.Group {
  const { outerRadius, innerRadius, width, outerMat, endMat, coreMat } = options;
  const group = new THREE.Group();

  // Outer cylindrical shell
  const outerGeo = new THREE.CylinderGeometry(outerRadius, outerRadius, width, 64, 1, true);
  const outerMesh = new THREE.Mesh(outerGeo, outerMat);
  outerMesh.castShadow = true;
  outerMesh.receiveShadow = true;
  group.add(outerMesh);

  // Inner cardboard tube shell (visible inside the hole)
  const coreGeo = new THREE.CylinderGeometry(innerRadius, innerRadius, width + 0.004, 48, 1, true);
  // Render both sides of the inner tube
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.castShadow = true;
  coreMesh.receiveShadow = true;
  group.add(coreMesh);

  // Thick cardboard core rim (annulus extruded slightly)
  const coreWallOuter = innerRadius + 0.025;
  const ringGeoTop = new THREE.RingGeometry(innerRadius, outerRadius, 64);
  ringGeoTop.rotateX(-Math.PI / 2);
  const topCap = new THREE.Mesh(ringGeoTop, endMat);
  topCap.position.y = width / 2;
  topCap.castShadow = true;
  topCap.receiveShadow = true;
  group.add(topCap);

  const ringGeoBot = new THREE.RingGeometry(innerRadius, outerRadius, 64);
  ringGeoBot.rotateX(Math.PI / 2);
  const botCap = new THREE.Mesh(ringGeoBot, endMat);
  botCap.position.y = -width / 2;
  botCap.castShadow = true;
  botCap.receiveShadow = true;
  group.add(botCap);

  // Subtle cardboard rim ring at both ends
  const coreRimGeo = new THREE.RingGeometry(innerRadius, coreWallOuter, 48);
  coreRimGeo.rotateX(-Math.PI / 2);
  const rimTop = new THREE.Mesh(coreRimGeo, coreMat);
  rimTop.position.y = width / 2 + 0.002;
  group.add(rimTop);

  const rimBot = new THREE.Mesh(coreRimGeo.clone(), coreMat);
  rimBot.rotateX(Math.PI);
  rimBot.position.y = -width / 2 - 0.002;
  group.add(rimBot);

  return group;
}

/**
 * Builds realistic 3D Papel A4 (Ultima Copy Box + leaning Ream)
 */
function buildPapelA4(withPhysics: boolean): PhysicsPart[] {
  const boxTex = createUltimaBoxTextures();
  const reamTex = createUltimaReamTexture();

  // 1. Main 5-ream box (approx 31cm x 23cm x 26cm scaled to ~1.25 x 0.95 x 1.05)
  const bw = 1.26;
  const bh = 1.02;
  const bd = 0.92;

  const boxMaterials = [
    new THREE.MeshStandardMaterial({ map: boxTex.side, roughness: 0.42, metalness: 0.04 }), // +x
    new THREE.MeshStandardMaterial({ map: boxTex.side, roughness: 0.42, metalness: 0.04 }), // -x
    new THREE.MeshStandardMaterial({ map: boxTex.top, roughness: 0.48, metalness: 0.02 }),  // +y
    new THREE.MeshStandardMaterial({ color: 0xe8e8e4, roughness: 0.6 }),                      // -y
    new THREE.MeshStandardMaterial({ map: boxTex.front, roughness: 0.38, metalness: 0.05 }), // +z
    new THREE.MeshStandardMaterial({ map: boxTex.front, roughness: 0.38, metalness: 0.05 }), // -z
  ];

  const boxGeo = new THREE.BoxGeometry(bw, bh, bd);
  const boxMesh = new THREE.Mesh(boxGeo, boxMaterials);
  boxMesh.castShadow = true;
  boxMesh.receiveShadow = true;

  // 2. Single A4 Ream leaning/resting beside the box
  const rw = 0.72;
  const rh = 1.02;
  const rd = 0.19;
  const reamMat = new THREE.MeshStandardMaterial({
    map: reamTex,
    roughness: 0.34,
    metalness: 0.05,
  });
  const reamEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xf3b700,
    roughness: 0.36,
  });
  const reamGeo = new THREE.BoxGeometry(rw, rh, rd);
  const reamMesh = new THREE.Mesh(reamGeo, [
    reamEdgeMat,
    reamEdgeMat,
    reamEdgeMat,
    reamEdgeMat,
    reamMat,
    reamMat,
  ]);
  reamMesh.castShadow = true;
  reamMesh.receiveShadow = true;

  if (!withPhysics) {
    boxMesh.position.set(-0.36, bh / 2, -0.06);
    boxMesh.rotation.y = -0.22;
    reamMesh.position.set(0.68, rh / 2, 0.22);
    reamMesh.rotation.y = 0.32;
    reamMesh.rotation.z = 0.04;
    return [
      { mesh: boxMesh, body: new CANNON.Body({ mass: 0 }) },
      { mesh: reamMesh, body: new CANNON.Body({ mass: 0 }) },
    ];
  }

  const boxBody = new CANNON.Body({
    mass: 4.5,
    shape: new CANNON.Box(new CANNON.Vec3(bw / 2, bh / 2, bd / 2)),
    position: new CANNON.Vec3(-0.36, bh / 2 + 1.4, -0.06),
    linearDamping: 0.25,
    angularDamping: 0.35,
  });
  boxBody.quaternion.setFromEuler(0, -0.22, 0);

  const reamBody = new CANNON.Body({
    mass: 1.4,
    shape: new CANNON.Box(new CANNON.Vec3(rw / 2, rh / 2, rd / 2)),
    position: new CANNON.Vec3(0.68, rh / 2 + 1.85, 0.22),
    linearDamping: 0.25,
    angularDamping: 0.35,
  });
  reamBody.quaternion.setFromEuler(0, 0.32, 0.04);

  return [
    { mesh: boxMesh, body: boxBody },
    { mesh: reamMesh, body: reamBody },
  ];
}

/**
 * Builds realistic 3D Papel A4 A1One (Red/White Box + leaning A1One Ream)
 */
function buildPapelA4A1One(withPhysics: boolean): PhysicsPart[] {
  const boxTex = createA1OneBoxTextures();
  const reamTex = createA1OneReamTexture();

  const bw = 1.26;
  const bh = 1.02;
  const bd = 0.92;

  const boxMaterials = [
    new THREE.MeshStandardMaterial({ map: boxTex.side, roughness: 0.42 }),
    new THREE.MeshStandardMaterial({ map: boxTex.side, roughness: 0.42 }),
    new THREE.MeshStandardMaterial({ map: boxTex.top, roughness: 0.4 }),
    new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.6 }),
    new THREE.MeshStandardMaterial({ map: boxTex.front, roughness: 0.38 }),
    new THREE.MeshStandardMaterial({ map: boxTex.front, roughness: 0.38 }),
  ];

  const boxMesh = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), boxMaterials);
  boxMesh.castShadow = true;
  boxMesh.receiveShadow = true;

  const rw = 0.72;
  const rh = 1.02;
  const rd = 0.19;
  const reamMat = new THREE.MeshStandardMaterial({ map: reamTex, roughness: 0.34 });
  const reamEdgeMat = new THREE.MeshStandardMaterial({ color: 0xd61f26, roughness: 0.38 });
  const reamMesh = new THREE.Mesh(new THREE.BoxGeometry(rw, rh, rd), [
    reamEdgeMat,
    reamEdgeMat,
    reamEdgeMat,
    reamEdgeMat,
    reamMat,
    reamMat,
  ]);
  reamMesh.castShadow = true;
  reamMesh.receiveShadow = true;

  if (!withPhysics) {
    boxMesh.position.set(-0.36, bh / 2, -0.06);
    boxMesh.rotation.y = -0.22;
    reamMesh.position.set(0.68, rh / 2, 0.22);
    reamMesh.rotation.y = 0.32;
    reamMesh.rotation.z = 0.04;
    return [
      { mesh: boxMesh, body: new CANNON.Body({ mass: 0 }) },
      { mesh: reamMesh, body: new CANNON.Body({ mass: 0 }) },
    ];
  }

  const boxBody = new CANNON.Body({
    mass: 4.5,
    shape: new CANNON.Box(new CANNON.Vec3(bw / 2, bh / 2, bd / 2)),
    position: new CANNON.Vec3(-0.36, bh / 2 + 1.4, -0.06),
    linearDamping: 0.25,
    angularDamping: 0.35,
  });
  boxBody.quaternion.setFromEuler(0, -0.22, 0);

  const reamBody = new CANNON.Body({
    mass: 1.4,
    shape: new CANNON.Box(new CANNON.Vec3(rw / 2, rh / 2, rd / 2)),
    position: new CANNON.Vec3(0.68, rh / 2 + 1.85, 0.22),
    linearDamping: 0.25,
    angularDamping: 0.35,
  });
  reamBody.quaternion.setFromEuler(0, 0.32, 0.04);

  return [
    { mesh: boxMesh, body: boxBody },
    { mesh: reamMesh, body: reamBody },
  ];
}

/**
 * Builds realistic 3D Rolo de Fatura (Thermal receipt roll with curved unrolled paper tail)
 */
function buildRoloFatura(withPhysics: boolean): PhysicsPart[] {
  const endTex = createPaperRollEndTexture(false);
  const coreTex = createCardboardCoreTexture(false);

  const outerMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8f9fb,
    roughness: 0.36,
    metalness: 0.0,
    clearcoat: 0.12,
    clearcoatRoughness: 0.4,
  });
  const endMat = new THREE.MeshStandardMaterial({
    map: endTex,
    roughness: 0.55,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    map: coreTex,
    roughness: 0.8,
    side: THREE.DoubleSide,
  });

  const radius = 0.56;
  const innerR = 0.16;
  const width = 0.92;

  const group = new THREE.Group();

  const roll = createHollowRollGroup({
    outerRadius: radius,
    innerRadius: innerR,
    width,
    outerMat,
    endMat,
    coreMat,
  });
  // Lay roll on its side along Z/X
  roll.rotation.z = Math.PI / 2;
  group.add(roll);

  // Curved unrolled thermal paper tongue flowing from bottom of roll onto the floor
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -radius + 0.02, 0.12),
    new THREE.Vector3(0, -radius + 0.01, 0.58),
    new THREE.Vector3(0, -radius + 0.035, 0.98),
    new THREE.Vector3(0, -radius + 0.08, 1.24),
  ]);
  const tailGeo = new THREE.PlaneGeometry(width * 0.98, 1.22, 1, 24);
  const pos = tailGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getY(i) + 0.61) / 1.22; // 0..1
    const pt = curve.getPoint(Math.min(1, Math.max(0, u)));
    pos.setXYZ(i, pos.getX(i), pt.y, pt.z);
  }
  tailGeo.computeVertexNormals();

  const tailMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.32,
    side: THREE.DoubleSide,
    clearcoat: 0.15,
  });
  const tailMesh = new THREE.Mesh(tailGeo, tailMat);
  tailMesh.castShadow = true;
  tailMesh.receiveShadow = true;
  group.add(tailMesh);

  // Slight angled presentation
  const wrapper = new THREE.Group();
  wrapper.add(group);

  if (!withPhysics) {
    wrapper.position.set(0.58, radius, 0.12);
    wrapper.rotation.y = -0.35;
  } else {
    const body = new CANNON.Body({
      mass: 2.2,
      shape: new CANNON.Cylinder(radius, radius, width, 24),
      position: new CANNON.Vec3(0, radius + 1.5, -0.15),
      linearDamping: 0.28,
      angularDamping: 0.4,
    });
    const qRot = new CANNON.Quaternion();
    qRot.setFromEuler(0, -0.35, 0);
    body.quaternion.copy(qRot);
    var rollBodyRef = body;
  }

  // Offset roll inside wrapper so physics center matches cylinder center
  const rollPart: PhysicsPart = {
    mesh: wrapper,
    body: withPhysics ? rollBodyRef! : new CANNON.Body({ mass: 0 }),
    baseScale: new THREE.Vector3(1, 1, 1),
  };

  // Add the real Thermal Paper Rolls 80x70MM 50 ROLLS/BOX blue-and-white box
  const fBoxTex = createThermalFaturaBoxTexture();
  const fbw = 1.05;
  const fbh = 0.62;
  const fbd = 0.85;
  const fBoxMat = new THREE.MeshStandardMaterial({ map: fBoxTex, roughness: 0.45 });
  const fBoxTopMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.55 });
  const fBoxMesh = new THREE.Mesh(new THREE.BoxGeometry(fbw, fbh, fbd), [
    fBoxMat,
    fBoxMat,
    fBoxTopMat,
    fBoxTopMat,
    fBoxMat,
    fBoxMat,
  ]);
  fBoxMesh.castShadow = true;
  fBoxMesh.receiveShadow = true;

  if (!withPhysics) {
    fBoxMesh.position.set(-0.62, fbh / 2, -0.15);
    fBoxMesh.rotation.y = 0.26;
    return [rollPart, { mesh: fBoxMesh, body: new CANNON.Body({ mass: 0 }) }];
  }

  const fBoxBody = new CANNON.Body({
    mass: 3.2,
    shape: new CANNON.Box(new CANNON.Vec3(fbw / 2, fbh / 2, fbd / 2)),
    position: new CANNON.Vec3(-1.38, fbh / 2 + 1.4, -0.25),
    linearDamping: 0.3,
    angularDamping: 0.4,
  });
  fBoxBody.quaternion.setFromEuler(0, 0.32, 0);

  return [rollPart, { mesh: fBoxMesh, body: fBoxBody }];
}

/**
 * Builds realistic 3D Rolo de TPA matching the real shrink-wrapped pack (with dark cores)
 * + loose rolls + the green-and-white 100 Rolls 57mm box.
 */
function buildRoloTPA(withPhysics: boolean): PhysicsPart[] {
  const endTex = createPaperRollEndTexture(false);
  const tpaBoxTex = createTPABoxTextures();

  const outerMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7f8fa,
    roughness: 0.34,
    clearcoat: 0.1,
  });
  const endMat = new THREE.MeshStandardMaterial({ map: endTex, roughness: 0.55 });
  // Dark black/charcoal inner cores matching image 1
  const darkCoreMat = new THREE.MeshStandardMaterial({
    color: 0x111418,
    roughness: 0.75,
    side: THREE.DoubleSide,
  });

  const r = 0.145;
  const innerR = 0.052;
  const w = 0.28;

  // 1. Shrink-wrapped pack of 5x2x2 = 20 compact TPA rolls (or 4x2x2 = 16)
  const packGroup = new THREE.Group();
  const cols = 4;
  const rows = 2;
  const tiers = 2;
  const stepX = r * 2.02;
  const stepZ = r * 2.02;

  for (let t = 0; t < tiers; t++) {
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const roll = createHollowRollGroup({
          outerRadius: r,
          innerRadius: innerR,
          width: w,
          outerMat,
          endMat,
          coreMat: darkCoreMat,
        });
        roll.position.set(
          (col - (cols - 1) / 2) * stepX,
          (t - 0.5) * w,
          (row - (rows - 1) / 2) * stepZ
        );
        packGroup.add(roll);
      }
    }
  }

  // Glossy translucent shrink-wrap film around the pack
  const packW = cols * stepX + 0.025;
  const packH = tiers * w + 0.02;
  const packD = rows * stepZ + 0.025;
  const shrinkMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.18,
    roughness: 0.08,
    clearcoat: 1.0,
    depthWrite: false,
  });
  const shrinkBox = new THREE.Mesh(new THREE.BoxGeometry(packW, packH, packD), shrinkMat);
  packGroup.add(shrinkBox);

  // 2. Green-and-white THERMAL PAPER ROLL 100 Rolls 57mm Box
  const bw = 0.96;
  const bh = 0.72;
  const bd = 0.84;
  const boxMaterials = [
    new THREE.MeshStandardMaterial({ map: tpaBoxTex.side, roughness: 0.45 }),
    new THREE.MeshStandardMaterial({ map: tpaBoxTex.side, roughness: 0.45 }),
    new THREE.MeshStandardMaterial({ map: tpaBoxTex.front, roughness: 0.4 }),
    new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.6 }),
    new THREE.MeshStandardMaterial({ map: tpaBoxTex.front, roughness: 0.4 }),
    new THREE.MeshStandardMaterial({ map: tpaBoxTex.front, roughness: 0.4 }),
  ];
  const boxMesh = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), boxMaterials);
  boxMesh.castShadow = true;
  boxMesh.receiveShadow = true;

  // 3. Two loose TPA rolls in front (1 upright, 1 lying)
  const looseR = 0.18;
  const looseW = 0.34;
  const loose1 = createHollowRollGroup({
    outerRadius: looseR,
    innerRadius: 0.062,
    width: looseW,
    outerMat,
    endMat,
    coreMat: darkCoreMat,
  });
  const loose2 = createHollowRollGroup({
    outerRadius: looseR,
    innerRadius: 0.062,
    width: looseW,
    outerMat,
    endMat,
    coreMat: darkCoreMat,
  });

  if (!withPhysics) {
    boxMesh.position.set(-0.55, bh / 2, -0.32);
    boxMesh.rotation.y = 0.25;
    packGroup.position.set(0.55, packH / 2, 0.05);
    packGroup.rotation.y = -0.25;
    loose1.position.set(-0.1, looseW / 2, 0.48);
    loose2.position.set(0.32, looseR, 0.56);
    loose2.rotation.set(Math.PI / 2, 0.3, 0.2);
    return [
      { mesh: boxMesh, body: new CANNON.Body({ mass: 0 }) },
      { mesh: packGroup, body: new CANNON.Body({ mass: 0 }) },
      { mesh: loose1, body: new CANNON.Body({ mass: 0 }) },
      { mesh: loose2, body: new CANNON.Body({ mass: 0 }) },
    ];
  }

  const boxBody = new CANNON.Body({
    mass: 3.4,
    shape: new CANNON.Box(new CANNON.Vec3(bw / 2, bh / 2, bd / 2)),
    position: new CANNON.Vec3(-1.18, bh / 2 + 1.3, -0.62),
    linearDamping: 0.3,
    angularDamping: 0.4,
  });
  boxBody.quaternion.setFromEuler(0, 0.28, 0);

  const packBody = new CANNON.Body({
    mass: 2.2,
    shape: new CANNON.Box(new CANNON.Vec3(packW / 2, packH / 2, packD / 2)),
    position: new CANNON.Vec3(-0.78, packH / 2 + 1.6, 0.35),
    linearDamping: 0.28,
    angularDamping: 0.38,
  });
  packBody.quaternion.setFromEuler(0, -0.18, 0);

  const l1Body = new CANNON.Body({
    mass: 0.7,
    shape: new CANNON.Cylinder(looseR, looseR, looseW, 18),
    position: new CANNON.Vec3(-0.36, looseW / 2 + 1.9, 0.72),
    linearDamping: 0.28,
    angularDamping: 0.38,
  });

  const l2Body = new CANNON.Body({
    mass: 0.7,
    shape: new CANNON.Cylinder(looseR, looseR, looseW, 18),
    position: new CANNON.Vec3(-0.02, looseR + 2.1, 0.78),
    linearDamping: 0.28,
    angularDamping: 0.38,
  });
  l2Body.quaternion.setFromEuler(Math.PI / 2, 0.35, 0.2);

  return [
    { mesh: boxMesh, body: boxBody },
    { mesh: packGroup, body: packBody },
    { mesh: loose1, body: l1Body },
    { mesh: loose2, body: l2Body },
  ];
}

/**
 * Builds realistic 3D Fita Cola:
 * - Kraft DURA Fita cola 50m x 72 unidades box
 * - Type 1: Amber/Brown packing tape stack
 * - Type 2: Transparent/Clear packing tape stack
 */
function buildFitaCola(withPhysics: boolean): PhysicsPart[] {
  const amberEndTex = createPaperRollEndTexture(true);
  const clearEndTex = createPaperRollEndTexture(false);
  const brandedCoreTex = createCardboardCoreTexture(true);
  const duraBoxTex = createDuraFitaColaBoxTexture();

  // Type 1: Amber Acrylic Tape
  const amberOuterMat = new THREE.MeshPhysicalMaterial({
    color: 0xd99b26,
    roughness: 0.12,
    metalness: 0.02,
    transmission: 0.32,
    transparent: true,
    opacity: 0.92,
    ior: 1.49,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const amberEndMat = new THREE.MeshPhysicalMaterial({
    map: amberEndTex,
    roughness: 0.24,
    clearcoat: 0.6,
  });

  // Type 2: Clear / Transparent Acrylic Tape
  const clearOuterMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaf0f6,
    roughness: 0.08,
    metalness: 0.02,
    transmission: 0.55,
    transparent: true,
    opacity: 0.78,
    ior: 1.49,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const clearEndMat = new THREE.MeshPhysicalMaterial({
    map: clearEndTex,
    roughness: 0.18,
    clearcoat: 0.75,
  });

  const coreMat = new THREE.MeshStandardMaterial({
    map: brandedCoreTex,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });

  // Kraft DURA Box
  const bw = 1.08;
  const bh = 0.84;
  const bd = 0.88;
  const duraMat = new THREE.MeshStandardMaterial({ map: duraBoxTex, roughness: 0.75 });
  const kraftTopMat = new THREE.MeshStandardMaterial({ color: 0xc49a6c, roughness: 0.78 });
  const boxMesh = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), [
    duraMat,
    duraMat,
    kraftTopMat,
    kraftTopMat,
    duraMat,
    duraMat,
  ]);
  boxMesh.castShadow = true;
  boxMesh.receiveShadow = true;

  const r = 0.34;
  const innerR = 0.19;
  const w = 0.26;

  // Stack of 3 Amber rolls
  const amberStack = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const roll = createHollowRollGroup({
      outerRadius: r,
      innerRadius: innerR,
      width: w,
      outerMat: amberOuterMat,
      endMat: amberEndMat,
      coreMat,
    });
    roll.position.y = (i - 1) * w;
    amberStack.add(roll);
  }

  // Stack of 2 Clear/Transparent rolls + 1 leaning in front
  const clearStack = new THREE.Group();
  for (let i = 0; i < 2; i++) {
    const roll = createHollowRollGroup({
      outerRadius: r,
      innerRadius: innerR,
      width: w,
      outerMat: clearOuterMat,
      endMat: clearEndMat,
      coreMat,
    });
    roll.position.y = (i - 0.5) * w;
    clearStack.add(roll);
  }

  const looseClear = createHollowRollGroup({
    outerRadius: r,
    innerRadius: innerR,
    width: w,
    outerMat: clearOuterMat,
    endMat: clearEndMat,
    coreMat,
  });

  if (!withPhysics) {
    boxMesh.position.set(-0.74, bh / 2, -0.18);
    boxMesh.rotation.y = 0.22;
    amberStack.position.set(0.38, (3 * w) / 2, 0.08);
    clearStack.position.set(1.12, w, -0.06);
    looseClear.position.set(0.68, r, 0.64);
    looseClear.rotation.set(Math.PI / 2, 0.3, 0.25);
    return [
      { mesh: boxMesh, body: new CANNON.Body({ mass: 0 }) },
      { mesh: amberStack, body: new CANNON.Body({ mass: 0 }) },
      { mesh: clearStack, body: new CANNON.Body({ mass: 0 }) },
      { mesh: looseClear, body: new CANNON.Body({ mass: 0 }) },
    ];
  }

  const boxBody = new CANNON.Body({
    mass: 3.6,
    shape: new CANNON.Box(new CANNON.Vec3(bw / 2, bh / 2, bd / 2)),
    position: new CANNON.Vec3(-0.65, bh / 2 + 1.3, -0.22),
    linearDamping: 0.3,
    angularDamping: 0.4,
  });
  boxBody.quaternion.setFromEuler(0, 0.22, 0);

  const amberBody = new CANNON.Body({
    mass: 1.8,
    shape: new CANNON.Cylinder(r, r, 3 * w, 24),
    position: new CANNON.Vec3(0.32, (3 * w) / 2 + 1.5, 0.08),
    linearDamping: 0.26,
    angularDamping: 0.38,
  });

  const clearBody = new CANNON.Body({
    mass: 1.2,
    shape: new CANNON.Cylinder(r, r, 2 * w, 24),
    position: new CANNON.Vec3(0.95, w + 1.7, -0.08),
    linearDamping: 0.26,
    angularDamping: 0.38,
  });

  const looseBody = new CANNON.Body({
    mass: 0.7,
    shape: new CANNON.Cylinder(r, r, w, 24),
    position: new CANNON.Vec3(0.55, r + 1.9, 0.58),
    linearDamping: 0.26,
    angularDamping: 0.38,
  });
  looseBody.quaternion.setFromEuler(Math.PI / 2, 0.3, 0.25);

  return [
    { mesh: boxMesh, body: boxBody },
    { mesh: amberStack, body: amberBody },
    { mesh: clearStack, body: clearBody },
    { mesh: looseClear, body: looseBody },
  ];
}

export function createProductParts(
  productId: ProductItem['id'],
  withPhysics = true
): PhysicsPart[] {
  switch (productId) {
    case 'papel-a4':
      return buildPapelA4(withPhysics);
    case 'papel-a4-a1one':
      return buildPapelA4A1One(withPhysics);
    case 'rolo-fatura':
      return buildRoloFatura(withPhysics);
    case 'rolo-tpa':
      return buildRoloTPA(withPhysics);
    case 'fita-cola':
      return buildFitaCola(withPhysics);
  }
}
