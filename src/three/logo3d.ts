import * as THREE from 'three';

/**
 * Builds a true 3D extruded relief of the exact P&S brand mark (/logo-ps-mark.png)
 * by layering depth slices behind a glossy front face so the silhouette is 100% faithful.
 */
export function createPSLogo3D(onReady?: () => void): THREE.Group {
  const logoGroup = new THREE.Group();

  const loader = new THREE.TextureLoader();
  const tex = loader.load('/logo-ps-mark.png', () => {
    onReady?.();
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const width = 3.2;
  const height = 3.2 * (235 / 521); // exact aspect ratio of logo-ps-mark.png
  const depth = 0.24;
  const layers = 22;

  const planeGeo = new THREE.PlaneGeometry(width, height);

  // Back & extruded depth slices (deep navy side-wall shading)
  const sideMat = new THREE.MeshStandardMaterial({
    map: tex,
    color: 0x05113d,
    transparent: true,
    alphaTest: 0.35,
    roughness: 0.45,
    metalness: 0.2,
    side: THREE.DoubleSide,
  });

  for (let i = 0; i < layers; i++) {
    const z = -depth / 2 + (i / layers) * depth;
    const slice = new THREE.Mesh(planeGeo, sideMat);
    slice.position.z = z;
    slice.castShadow = i === 0 || i === layers - 1;
    logoGroup.add(slice);
  }

  // Glossy crisp front face with exact brand colors
  const frontMat = new THREE.MeshPhysicalMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.35,
    roughness: 0.16,
    metalness: 0.05,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
  });

  const frontMesh = new THREE.Mesh(planeGeo, frontMat);
  frontMesh.position.z = depth / 2 + 0.004;
  frontMesh.castShadow = true;
  logoGroup.add(frontMesh);

  return logoGroup;
}
