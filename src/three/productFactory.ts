import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import {
  createCardboardCoreTexture,
  createPaperRollEndTexture,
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
    wrapper.position.set(0, radius, -0.15);
    wrapper.rotation.y = -0.35;
    return [{ mesh: wrapper, body: new CANNON.Body({ mass: 0 }), baseScale: new THREE.Vector3(1, 1, 1) }];
  }

  const body = new CANNON.Body({
    mass: 2.2,
    shape: new CANNON.Cylinder(radius, radius, width, 24),
    position: new CANNON.Vec3(0, radius + 1.5, -0.15),
    linearDamping: 0.28,
    angularDamping: 0.4,
  });
  // Rotate physics cylinder to match lying orientation
  const qRot = new CANNON.Quaternion();
  qRot.setFromEuler(0, -0.35, 0);
  body.quaternion.copy(qRot);

  // Offset roll inside wrapper so physics center matches cylinder center
  return [{ mesh: wrapper, body, baseScale: new THREE.Vector3(1, 1, 1) }];
}

/**
 * Builds realistic 3D Rolo de TPA (Cluster of 4 compact thermal POS rolls)
 */
function buildRoloTPA(withPhysics: boolean): PhysicsPart[] {
  const endTex = createPaperRollEndTexture(false);
  const coreTex = createCardboardCoreTexture(false);

  const outerMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7f8fa,
    roughness: 0.34,
    clearcoat: 0.1,
  });
  const endMat = new THREE.MeshStandardMaterial({
    map: endTex,
    roughness: 0.55,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    map: coreTex,
    roughness: 0.82,
    side: THREE.DoubleSide,
  });

  const r = 0.29;
  const innerR = 0.085;
  const w = 0.46;

  const configs = [
    { pos: [-0.32, w / 2, -0.12], rot: [0, 0.2, 0] },
    { pos: [0.32, w / 2, -0.12], rot: [0, -0.3, 0] },
    { pos: [0, w + w / 2, -0.12], rot: [0, 0.5, 0] },
    { pos: [0.16, r, 0.48], rot: [Math.PI / 2, 0.35, 0.25] },
  ];

  return configs.map((cfg, idx) => {
    const roll = createHollowRollGroup({
      outerRadius: r,
      innerRadius: innerR,
      width: w,
      outerMat,
      endMat,
      coreMat,
    });

    if (!withPhysics) {
      roll.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      roll.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      return { mesh: roll, body: new CANNON.Body({ mass: 0 }) };
    }

    const body = new CANNON.Body({
      mass: 0.9,
      shape: new CANNON.Cylinder(r, r, w, 20),
      position: new CANNON.Vec3(cfg.pos[0], cfg.pos[1] + 1.2 + idx * 0.22, cfg.pos[2]),
      linearDamping: 0.28,
      angularDamping: 0.38,
    });
    body.quaternion.setFromEuler(cfg.rot[0], cfg.rot[1], cfg.rot[2]);

    return { mesh: roll, body };
  });
}

/**
 * Builds realistic 3D Fita Cola (3 glossy translucent amber packing tape rolls)
 */
function buildFitaCola(withPhysics: boolean): PhysicsPart[] {
  const tapeEndTex = createPaperRollEndTexture(true);
  const brandedCoreTex = createCardboardCoreTexture(true);

  const outerTapeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe5b248,
    roughness: 0.12,
    metalness: 0.02,
    transmission: 0.35,
    transparent: true,
    opacity: 0.92,
    ior: 1.49,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const endTapeMat = new THREE.MeshPhysicalMaterial({
    map: tapeEndTex,
    roughness: 0.24,
    clearcoat: 0.6,
  });

  const coreMat = new THREE.MeshStandardMaterial({
    map: brandedCoreTex,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });

  const r = 0.46;
  const innerR = 0.26;
  const w = 0.34;

  const configs = [
    { pos: [-0.28, w / 2, -0.08], rot: [0, 0.2, 0] },
    { pos: [-0.24, w + w / 2, -0.05], rot: [0, 1.1, 0] },
    { pos: [0.46, r * 0.95, 0.18], rot: [Math.PI / 2 - 0.18, 0.4, 0.3] },
  ];

  return configs.map((cfg, idx) => {
    const roll = createHollowRollGroup({
      outerRadius: r,
      innerRadius: innerR,
      width: w,
      outerMat: outerTapeMat,
      endMat: endTapeMat,
      coreMat,
    });

    if (!withPhysics) {
      roll.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      roll.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      return { mesh: roll, body: new CANNON.Body({ mass: 0 }) };
    }

    const body = new CANNON.Body({
      mass: 1.1,
      shape: new CANNON.Cylinder(r, r, w, 24),
      position: new CANNON.Vec3(cfg.pos[0], cfg.pos[1] + 1.3 + idx * 0.25, cfg.pos[2]),
      linearDamping: 0.26,
      angularDamping: 0.38,
    });
    body.quaternion.setFromEuler(cfg.rot[0], cfg.rot[1], cfg.rot[2]);

    return { mesh: roll, body };
  });
}

export function createProductParts(
  productId: ProductItem['id'],
  withPhysics = true
): PhysicsPart[] {
  switch (productId) {
    case 'papel-a4':
      return buildPapelA4(withPhysics);
    case 'rolo-fatura':
      return buildRoloFatura(withPhysics);
    case 'rolo-tpa':
      return buildRoloTPA(withPhysics);
    case 'fita-cola':
      return buildFitaCola(withPhysics);
  }
}
