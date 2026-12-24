import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { ProductItem, RollSizeOption } from '../data/products';
import { createProductParts } from '../three/productFactory';

interface ProductMini3DProps {
  product: ProductItem;
  selectedSize?: RollSizeOption;
  mobileLayout?: boolean;
}

export function ProductMini3D({
  product,
  selectedSize,
  mobileLayout = false,
}: ProductMini3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rollMeshRef = useRef<THREE.Object3D | null>(null);

  useEffect(() => {
    if (rollMeshRef.current && product.id === 'rolo-fatura' && selectedSize) {
      rollMeshRef.current.scale.set(
        selectedSize.scale.x,
        selectedSize.scale.y,
        selectedSize.scale.z
      );
    }
  }, [product.id, selectedSize]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(mobileLayout ? 0xffffff : 0xf6f8fb);

    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / container.clientHeight,
      0.1,
      30
    );
    // On mobile, pull back comfortably and frame the product in the visible upper-middle zone
    if (mobileLayout) {
      camera.position.set(0, 1.85, 6.2);
      camera.lookAt(0, -0.38, 0);
    } else {
      camera.position.set(0, 1.75, 5.1);
      camera.lookAt(0, 0.32, 0);
    }

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const ambient = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambient);

    const dir = new THREE.DirectionalLight(0xffffff, 1.5);
    dir.position.set(2.8, 5, 3.5);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.radius = 5;
    scene.add(dir);

    const floorGeo = new THREE.PlaneGeometry(14, 14);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.11 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const pivot = new THREE.Group();
    const parts = createProductParts(product.id, false);
    parts.forEach((p) => pivot.add(p.mesh));
    rollMeshRef.current = parts[0]?.mesh || null;
    if (product.id === 'rolo-fatura' && selectedSize && rollMeshRef.current) {
      rollMeshRef.current.scale.set(selectedSize.scale.x, selectedSize.scale.y, selectedSize.scale.z);
    }
    scene.add(pivot);

    let dragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = -0.3;
    let targetRotX = 0.05;

    const domEl = renderer.domElement;
    const onDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      targetRotY += (e.clientX - prevX) * 0.012;
      targetRotX = Math.max(-0.4, Math.min(0.5, targetRotX + (e.clientY - prevY) * 0.008));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    domEl.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!dragging) {
        targetRotY += 0.005;
      }
      pivot.rotation.y += (targetRotY - pivot.rotation.y) * 0.1;
      pivot.rotation.x += (targetRotX - pivot.rotation.x) * 0.1;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      pmrem.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [product.id, mobileLayout]);

  return (
    <div
      className={`relative w-full h-full touch-none overflow-hidden cursor-grab active:cursor-grabbing ${
        mobileLayout ? 'bg-white' : 'min-h-[440px] bg-[#F6F8FB]'
      }`}
    >
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}
