import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { motion } from 'framer-motion';
import { createPSLogo3D } from '../three/logo3d';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f6f9);

    const initialAspect = container.clientWidth / container.clientHeight;
    const isMobile = initialAspect < 0.85;
    const camera = new THREE.PerspectiveCamera(40, initialAspect, 0.1, 50);
    camera.position.set(0, 0.18, isMobile ? 7.6 : 5.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(3, 6, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.radius = 6;
    scene.add(keyLight);

    const floorGeo = new THREE.PlaneGeometry(20, 20);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.1 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.25;
    floor.receiveShadow = true;
    scene.add(floor);

    let textureReady = false;
    const logo = createPSLogo3D(() => {
      textureReady = true;
    });
    logo.position.y = 1.6;
    logo.scale.setScalar(isMobile ? 0.56 : 0.85);
    scene.add(logo);

    // Spring physics state for logo drop
    let posY = 1.6;
    let velY = 0;
    const targetY = 0.1;
    let pointerX = 0;
    let pointerY = 0;

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      if (!container) return;
      const asp = container.clientWidth / container.clientHeight;
      const mob = asp < 0.85;
      camera.aspect = asp;
      camera.position.z = mob ? 7.6 : 5.6;
      logo.scale.setScalar(mob ? 0.56 : 0.85);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    let framesRendered = 0;
    let completed = false;
    const startTime = performance.now();

    const finishSplash = () => {
      if (completed) return;
      completed = true;
      onComplete();
    };

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = (performance.now() - startTime) / 1000;
      framesRendered += 1;

      // Damped spring physics drop
      const force = (targetY - posY) * 0.12;
      velY = (velY + force) * 0.78;
      posY += velY;

      logo.position.y = posY + Math.sin(elapsed * 2.2) * 0.03;
      logo.rotation.y += (pointerX * 0.35 + Math.sin(elapsed * 1.1) * 0.14 - logo.rotation.y) * 0.08;
      logo.rotation.x += (pointerY * 0.15 - logo.rotation.x) * 0.08;

      renderer.render(scene, camera);

      // Ensure minimum 3.4s studio reveal + texture loaded + enough WebGL frames for main scene
      if (elapsed >= 3.4 && textureReady && framesRendered >= 45) {
        finishSplash();
      }
    };
    animate();

    // Safety fallback max wait 4.8s
    const timer = window.setTimeout(finishSplash, 4800);

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      onClick={onComplete}
      className="fixed inset-0 z-50 flex flex-col items-center justify-end bg-[#F4F6F9] cursor-pointer select-none"
    >
      <div ref={containerRef} className="absolute inset-0 w-full h-full" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.6 }}
        className="relative z-10 pb-16 px-6 text-center pointer-events-none"
      >
        <p className="font-display text-xs sm:text-base tracking-[0.32em] sm:tracking-[0.42em] font-bold text-[#081B5B]">
          SMART SOLUTIONS
        </p>
        <div className="mt-4 mx-auto w-36 h-[2px] bg-[#081B5B]/10 overflow-hidden rounded-full">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 3.2, ease: 'easeInOut' }}
            className="h-full w-full bg-gradient-to-r from-[#081B5B] to-[#2563EB]"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
