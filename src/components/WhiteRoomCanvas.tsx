import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { ProductItem, RollSizeOption } from '../data/products';
import { createProductParts, type PhysicsPart } from '../three/productFactory';
import { createPOSPrinter3D, type POSPrinterRig } from '../three/posPrinter';
import { createTPATerminal3D } from '../three/tpaTerminal';

export type PrinterState = 'idle' | 'loading' | 'loaded' | 'printing' | 'printed';

interface WhiteRoomCanvasProps {
  activeProduct: ProductItem;
  selectedRollSize?: RollSizeOption;
  resetSignal?: number;
  printerState?: PrinterState;
  onPrinterGreenClick?: () => void;
  onReceiptClick?: () => void;
  onRollLoaded?: () => void;
  onPrintComplete?: () => void;
}

export function WhiteRoomCanvas({
  activeProduct,
  selectedRollSize,
  resetSignal = 0,
  printerState = 'idle',
  onPrinterGreenClick,
  onReceiptClick,
  onRollLoaded,
  onPrintComplete,
}: WhiteRoomCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHoveringProduct, setIsHoveringProduct] = useState(false);
  const [isHoveringGreenBtn, setIsHoveringGreenBtn] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const worldRef = useRef<CANNON.World | null>(null);
  const partsRef = useRef<
    Array<PhysicsPart & { isPrinter?: boolean; isLoadableRoll?: boolean }>
  >([]);
  const printerRigRef = useRef<POSPrinterRig | null>(null);

  const targetScaleRef = useRef(new THREE.Vector3(1, 1, 1));
  const currentScaleRef = useRef(new THREE.Vector3(1, 1, 1));

  // Keep latest callbacks & printerState in refs for the RAF loop
  const printerStateRef = useRef<PrinterState>(printerState);
  const callbacksRef = useRef({ onPrinterGreenClick, onReceiptClick, onRollLoaded, onPrintComplete });
  callbacksRef.current = { onPrinterGreenClick, onReceiptClick, onRollLoaded, onPrintComplete };

  // Track animation progress for loading & printing
  const loadAnimRef = useRef({
    active: false,
    progress: 0,
    startPos: new THREE.Vector3(),
    doneCalled: false,
  });
  const printAnimRef = useRef({
    active: false,
    progress: 0,
    doneCalled: false,
  });

  useEffect(() => {
    printerStateRef.current = printerState;
    const rollPart =
      partsRef.current.find((p) => p.isLoadableRoll) ||
      partsRef.current.find((p) => !p.isPrinter);

    if (printerState === 'loading') {
      if (rollPart) {
        rollPart.body.collisionResponse = false;
        rollPart.body.sleep();
      }
      loadAnimRef.current = {
        active: true,
        progress: 0,
        startPos: rollPart
          ? new THREE.Vector3(
              rollPart.body.position.x,
              rollPart.body.position.y,
              rollPart.body.position.z
            )
          : new THREE.Vector3(-0.92, 0.56, 0),
        doneCalled: false,
      };
      printAnimRef.current = { active: false, progress: 0, doneCalled: false };
      printerRigRef.current?.setPrintProgress(0);
    } else if (printerState === 'printing') {
      printAnimRef.current = { active: true, progress: 0, doneCalled: false };
    } else if (printerState === 'idle') {
      if (rollPart) {
        rollPart.body.collisionResponse = true;
        rollPart.body.wakeUp();
      }
      loadAnimRef.current.active = false;
      printAnimRef.current = { active: false, progress: 0, doneCalled: false };
      printerRigRef.current?.setLidOpen(0);
      printerRigRef.current?.setPrintProgress(0);
    }
  }, [printerState]);

  // Update target scale & receipt size/texture when Rolo de Fatura size changes
  useEffect(() => {
    if (activeProduct.id === 'rolo-fatura' && selectedRollSize) {
      targetScaleRef.current.set(
        selectedRollSize.scale.x,
        selectedRollSize.scale.y,
        selectedRollSize.scale.z
      );
      if (printerRigRef.current?.setReceiptSize) {
        printerRigRef.current.setReceiptSize(selectedRollSize.id, selectedRollSize.label);
      } else {
        printerRigRef.current?.setReceiptTexture(selectedRollSize.label);
      }
    } else {
      targetScaleRef.current.set(1, 1, 1);
    }
  }, [activeProduct.id, selectedRollSize]);

  // Initialize Three.js + Cannon-es World once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    // Soft architectural off-white cyclorama studio (comfortable on the eyes, zero glare)
    scene.background = new THREE.Color(0xf3f5f8);
    scene.fog = new THREE.Fog(0xf3f5f8, 12, 24);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / container.clientHeight,
      0.1,
      60
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.78);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
    keyLight.position.set(3.5, 7.5, 4.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    const d = 4.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.radius = 5;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf0f6ff, 0.55);
    fillLight.position.set(-4.5, 4.0, -3.5);
    scene.add(fillLight);

    // Studio cyclorama floor with subtle radial spotlight falloff + soft contact shadows
    const floorCanvas = document.createElement('canvas');
    floorCanvas.width = 512;
    floorCanvas.height = 512;
    const fCtx = floorCanvas.getContext('2d')!;
    const fGrad = fCtx.createRadialGradient(256, 256, 20, 256, 256, 256);
    fGrad.addColorStop(0, '#FCFDFE');
    fGrad.addColorStop(0.55, '#F3F5F8');
    fGrad.addColorStop(1, '#E6EAF0');
    fCtx.fillStyle = fGrad;
    fCtx.fillRect(0, 0, 512, 512);
    const floorTex = new THREE.CanvasTexture(floorCanvas);
    floorTex.colorSpace = THREE.SRGBColorSpace;

    const baseFloor = new THREE.Mesh(
      new THREE.CircleGeometry(18, 64),
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.92,
        metalness: 0.0,
      })
    );
    baseFloor.rotation.x = -Math.PI / 2;
    baseFloor.position.y = -0.002;
    baseFloor.receiveShadow = true;
    scene.add(baseFloor);

    const floorGeo = new THREE.PlaneGeometry(40, 40);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.14 });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -18, 0),
    });
    world.broadphase = new CANNON.SAPBroadphase(world);
    world.allowSleep = false;

    const defaultMaterial = new CANNON.Material('studio');
    const contactMaterial = new CANNON.ContactMaterial(defaultMaterial, defaultMaterial, {
      friction: 0.52,
      restitution: 0.24,
    });
    world.addContactMaterial(contactMaterial);
    world.defaultContactMaterial = contactMaterial;

    const floorBody = new CANNON.Body({
      type: CANNON.Body.STATIC,
      shape: new CANNON.Plane(),
      material: defaultMaterial,
    });
    floorBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    world.addBody(floorBody);

    const wallPositions: Array<{ pos: [number, number, number]; rot: [number, number, number] }> = [
      { pos: [0, 0, -2.8], rot: [0, 0, 0] },
      { pos: [0, 0, 2.8], rot: [0, Math.PI, 0] },
      { pos: [-3.4, 0, 0], rot: [0, Math.PI / 2, 0] },
      { pos: [3.4, 0, 0], rot: [0, -Math.PI / 2, 0] },
    ];
    wallPositions.forEach((w) => {
      const wall = new CANNON.Body({
        type: CANNON.Body.STATIC,
        shape: new CANNON.Plane(),
        material: defaultMaterial,
      });
      wall.position.set(...w.pos);
      wall.quaternion.setFromEuler(...w.rot);
      world.addBody(wall);
    });

    worldRef.current = world;

    const getResponsiveRadius = (asp: number) =>
      asp < 0.65 ? 9.4 : asp < 0.9 ? 7.0 : 4.55;

    const initialAspect = container.clientWidth / container.clientHeight;
    let orbitTheta = 0.24;
    let orbitPhi = 1.12;
    let orbitRadius = getResponsiveRadius(initialAspect);
    let targetTheta = 0.24;
    let targetPhi = 1.12;
    let targetRadius = orbitRadius;

    const pointerNDC = new THREE.Vector2(0, 0);
    let draggingMode: 'none' | 'product' | 'camera' = 'none';
    let draggedPart: (PhysicsPart & { isPrinter?: boolean }) | null = null;
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const dragOffset = new THREE.Vector3();
    const dragTarget = new THREE.Vector3();
    const intersectPt = new THREE.Vector3();
    let prevClientX = 0;
    let prevClientY = 0;

    const raycaster = new THREE.Raycaster();
    const getMeshes = () => partsRef.current.map((p) => p.mesh);

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (draggingMode === 'product' && draggedPart) {
        raycaster.setFromCamera(pointerNDC, camera);
        if (raycaster.ray.intersectPlane(dragPlane, intersectPt)) {
          dragTarget.copy(intersectPt).add(dragOffset);
          dragTarget.x = Math.max(-2.5, Math.min(2.5, dragTarget.x));
          dragTarget.z = Math.max(-1.9, Math.min(1.9, dragTarget.z));

          // Pull physics body smoothly toward cursor 3D target with gentle lift
          const b = draggedPart.body;
          b.wakeUp();
          b.velocity.set(
            (dragTarget.x - b.position.x) * 14,
            (dragTarget.y - b.position.y) * 12,
            (dragTarget.z - b.position.z) * 14
          );
          // Subtle natural yaw when sliding left/right
          const dx = e.clientX - prevClientX;
          b.angularVelocity.y = dx * 0.06;
        }
      } else if (draggingMode === 'camera') {
        const dx = e.clientX - prevClientX;
        const dy = e.clientY - prevClientY;
        targetTheta -= dx * 0.007;
        targetPhi = Math.max(0.55, Math.min(1.42, targetPhi - dy * 0.006));
      } else {
        raycaster.setFromCamera(pointerNDC, camera);
        // Check green POS button or printed receipt hover first
        const rig = printerRigRef.current;
        if (rig) {
          if (rig.receiptMesh.visible) {
            const receiptHits = raycaster.intersectObject(rig.receiptMesh, false);
            if (receiptHits.length > 0) {
              setIsHoveringGreenBtn(true);
              setIsHoveringProduct(false);
              prevClientX = e.clientX;
              prevClientY = e.clientY;
              return;
            }
          }
          if (printerStateRef.current === 'loaded' || printerStateRef.current === 'printed') {
            const btnHits = raycaster.intersectObject(rig.greenButton, false);
            if (btnHits.length > 0) {
              setIsHoveringGreenBtn(true);
              setIsHoveringProduct(false);
              prevClientX = e.clientX;
              prevClientY = e.clientY;
              return;
            }
          }
        }
        setIsHoveringGreenBtn(false);

        const hits = raycaster.intersectObjects(getMeshes(), true);
        // Hovering over any visible physics part (product or POS printer) shows grab cursor
        const hasVisibleHit = hits.some((h) => h.object.visible);
        setIsHoveringProduct(hasVisibleHit);
      }

      prevClientX = e.clientX;
      prevClientY = e.clientY;
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      prevClientX = e.clientX;
      prevClientY = e.clientY;

      raycaster.setFromCamera(pointerNDC, camera);

      // Check click on 3D Printed Receipt (tear off & view isolated) or Green Print Button
      const rig = printerRigRef.current;
      if (rig) {
        if (rig.receiptMesh.visible) {
          const receiptHits = raycaster.intersectObject(rig.receiptMesh, false);
          if (receiptHits.length > 0) {
            rig.setPrintProgress(0);
            callbacksRef.current.onReceiptClick?.();
            return;
          }
        }
        const btnHits = raycaster.intersectObject(rig.greenButton, false);
        if (btnHits.length > 0) {
          callbacksRef.current.onPrinterGreenClick?.();
          return;
        }
      }

      const hits = raycaster.intersectObjects(getMeshes(), true);
      if (hits.length > 0) {
        let hitObj: THREE.Object3D | null = hits[0].object;
        let found: (PhysicsPart & { isPrinter?: boolean }) | null = null;
        while (hitObj && !found) {
          found = partsRef.current.find((p) => p.mesh === hitObj) || null;
          hitObj = hitObj.parent;
        }
        if (found && found.mesh.visible) {
          draggingMode = 'product';
          draggedPart = found;
          found.body.wakeUp();
          // Tactile physics hop & micro-spin on touch/click
          found.body.applyImpulse(new CANNON.Vec3(0, 1.8, 0));
          found.body.angularVelocity.y += (Math.random() > 0.5 ? 1 : -1) * 1.2;
          const liftY = found.body.position.y + 0.14;
          dragPlane.set(new THREE.Vector3(0, 1, 0), -liftY);
          if (raycaster.ray.intersectPlane(dragPlane, intersectPt)) {
            dragOffset.set(
              found.body.position.x - intersectPt.x,
              liftY - intersectPt.y,
              found.body.position.z - intersectPt.z
            );
          } else {
            dragOffset.set(0, 0.14, 0);
          }
          setIsDragging(true);
          return;
        }
      }

      draggingMode = 'camera';
      setIsDragging(true);
    };

    const onPointerUp = () => {
      draggingMode = 'none';
      draggedPart = null;
      setIsDragging(false);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetRadius = Math.max(2.9, Math.min(6.8, targetRadius + e.deltaY * 0.0025));
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const asp = container.clientWidth / container.clientHeight;
      camera.aspect = asp;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
      targetRadius = getResponsiveRadius(asp);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    let lastTime = performance.now();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 1 / 30);
      lastTime = now;

      const pState = printerStateRef.current;

      // Always step Cannon physics so both products and the POS printer can be moved anytime
      world.step(1 / 60, dt, 3);

      currentScaleRef.current.lerp(targetScaleRef.current, 0.14);

      const rig = printerRigRef.current;
      const rollPart =
        partsRef.current.find((p) => p.isLoadableRoll) ||
        partsRef.current.find((p) => !p.isPrinter);

      // Sync printer & non-roll physics parts
      for (const part of partsRef.current) {
        if (part === rollPart && pState !== 'idle') {
          continue;
        }
        part.mesh.visible = true;
        part.mesh.position.set(part.body.position.x, part.body.position.y, part.body.position.z);
        part.mesh.quaternion.set(
          part.body.quaternion.x,
          part.body.quaternion.y,
          part.body.quaternion.z,
          part.body.quaternion.w
        );
        if (part.baseScale) {
          part.mesh.scale.copy(currentScaleRef.current);
        }
      }

      // Handle realistic 3-phase drop-in roll loading into POS / TPA paper bay
      if (pState === 'loading' && loadAnimRef.current.active && rig && rollPart) {
        const anim = loadAnimRef.current;
        anim.progress = Math.min(1, anim.progress + dt * 0.65);
        const t = anim.progress;

        // Phase 1 (0..0.22): Open lid smoothly
        // Phase 2 (0.15..0.48): Lift roll above open paper bay & align roll axis with printer bay
        // Phase 3 (0.48..0.74): Drop roll vertically down into the cradle (visible inside bay!)
        // Phase 4 (0.76..1.0): Close lid onto roll & leave tiny paper tip in slot
        const lidOpen =
          t < 0.22
            ? t / 0.22
            : t > 0.76
            ? Math.max(0, 1 - (t - 0.76) / 0.24)
            : 1;
        rig.setLidOpen(lidOpen);

        // Compute world-space hover point directly above the printer's open paper bay
        const bayOffsetLocal = new THREE.Vector3(0, 0.14, -0.08);
        bayOffsetLocal.applyQuaternion(rig.root.quaternion);
        const bayWorld = rig.root.position.clone().add(bayOffsetLocal);
        const hoverAboveBay = bayWorld.clone().add(new THREE.Vector3(0, 0.88, 0));

        // Target quaternion aligned with the printer's X-axis (horizontal roll inside bay)
        const alignedQuat = rig.root.quaternion.clone();

        if (t < 0.48) {
          const lt = Math.max(0, Math.min(1, (t - 0.12) / 0.36));
          const ease = lt < 0.5 ? 2 * lt * lt : 1 - Math.pow(-2 * lt + 2, 2) / 2;
          rollPart.mesh.position.lerpVectors(anim.startPos, hoverAboveBay, ease);
          rollPart.mesh.quaternion.slerp(alignedQuat, 0.16);
          const s = 1 - ease * 0.38;
          rollPart.mesh.scale.copy(currentScaleRef.current).multiplyScalar(s);
          rollPart.mesh.visible = true;
        } else if (t < 0.76) {
          // Drop straight down into the open paper cradle
          const dtDrop = (t - 0.48) / 0.28;
          const dropEase = dtDrop * dtDrop; // gravity-like acceleration into bay
          rollPart.mesh.position.lerpVectors(hoverAboveBay, bayWorld, dropEase);
          rollPart.mesh.quaternion.slerp(alignedQuat, 0.25);
          rollPart.mesh.scale.copy(currentScaleRef.current).multiplyScalar(0.62);
          rollPart.mesh.visible = true;
        } else {
          // Lid closes over the seated roll
          rollPart.mesh.position.copy(bayWorld);
          rollPart.mesh.scale.copy(currentScaleRef.current).multiplyScalar(0.62);
          rollPart.mesh.visible = t < 0.86;
        }

        if (t >= 1 && !anim.doneCalled) {
          anim.doneCalled = true;
          anim.active = false;
          callbacksRef.current.onRollLoaded?.();
        }
      } else if ((pState === 'loaded' || pState === 'printing' || pState === 'printed') && rollPart) {
        rollPart.mesh.visible = false;
      }

      // Handle POS green button pulse & receipt printing animation
      if (rig) {
        const btnMat = rig.greenButton.material as THREE.MeshPhysicalMaterial;
        const ledMat = rig.statusLed.material as THREE.MeshStandardMaterial;

        if (pState === 'loaded') {
          const pulse = 0.55 + Math.sin(now * 0.008) * 0.45;
          btnMat.emissiveIntensity = pulse;
          ledMat.emissiveIntensity = 1.4;
        } else if (pState === 'printing') {
          btnMat.emissiveIntensity = 1.4;
          ledMat.emissiveIntensity = (Math.sin(now * 0.025) > 0 ? 2.0 : 0.3);
          const pAnim = printAnimRef.current;
          pAnim.progress = Math.min(1, pAnim.progress + dt * 0.75);
          // Ease out receipt feed
          const ease = 1 - Math.pow(1 - pAnim.progress, 2.2);
          rig.setPrintProgress(ease);
          if (pAnim.progress >= 1 && !pAnim.doneCalled) {
            pAnim.doneCalled = true;
            pAnim.active = false;
            callbacksRef.current.onPrintComplete?.();
          }
        } else {
          btnMat.emissiveIntensity = 0.35;
          ledMat.emissiveIntensity = 0.8;
        }
      }

      orbitTheta += (targetTheta + pointerNDC.x * 0.08 - orbitTheta) * 0.08;
      orbitPhi += (targetPhi - pointerNDC.y * 0.05 - orbitPhi) * 0.08;
      orbitRadius += (targetRadius - orbitRadius) * 0.08;

      camera.position.x = orbitRadius * Math.sin(orbitPhi) * Math.sin(orbitTheta);
      camera.position.y = orbitRadius * Math.cos(orbitPhi) + 0.35;
      camera.position.z = orbitRadius * Math.sin(orbitPhi) * Math.cos(orbitTheta);
      camera.lookAt(0, initialAspect < 0.65 ? 0.32 : 0.48, 0);

      keyLight.position.x = 3.5 + pointerNDC.x * 0.8;
      keyLight.position.z = 4.5 - pointerNDC.y * 0.6;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      pmrem.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  // Swap 3D product + POS printer whenever activeProduct or resetSignal changes
  useEffect(() => {
    const scene = sceneRef.current;
    const world = worldRef.current;
    if (!scene || !world) return;

    // Remove previous product meshes and bodies
    for (const part of partsRef.current) {
      scene.remove(part.mesh);
      world.removeBody(part.body);
    }
    partsRef.current = [];

    // Remove previous POS printer if any
    if (printerRigRef.current) {
      scene.remove(printerRigRef.current.root);
      printerRigRef.current = null;
    }

    const newParts: Array<
      PhysicsPart & { isPrinter?: boolean; isLoadableRoll?: boolean }
    > = createProductParts(activeProduct.id, true);

    const hasPrinterMachine = activeProduct.id === 'rolo-fatura' || activeProduct.id === 'rolo-tpa';

    if (activeProduct.id === 'rolo-fatura') {
      if (newParts[0]) {
        newParts[0].isLoadableRoll = true;
        newParts[0].body.position.set(-0.32, 1.85, 0.45);
        if (newParts[0].baseScale) {
          newParts[0].mesh.scale.copy(currentScaleRef.current);
        }
      }

      const rig = createPOSPrinter3D(selectedRollSize?.label || '80mm × 80m');
      if (selectedRollSize && rig.setReceiptSize) {
        rig.setReceiptSize(selectedRollSize.id, selectedRollSize.label);
      }
      rig.root.position.set(0.98, 0.8, 0.08);
      rig.root.rotation.y = -0.26;
      printerRigRef.current = rig;

      const pBody = new CANNON.Body({
        mass: 3.2,
        shape: new CANNON.Box(new CANNON.Vec3(0.52, 0.45, 0.7)),
        position: new CANNON.Vec3(0.98, 0.8, 0.08),
        linearDamping: 0.35,
        angularDamping: 0.45,
      });
      pBody.quaternion.setFromEuler(0, -0.26, 0);
      rig.root.children.forEach((child) => {
        child.position.y -= 0.45;
      });
      newParts.push({ mesh: rig.root, body: pBody, isPrinter: true });
    } else if (activeProduct.id === 'rolo-tpa') {
      // Tag one of the loose TPA rolls as the loadable roll for "Ver exemplo"
      if (newParts[2]) {
        newParts[2].isLoadableRoll = true;
      }

      const rig = createTPATerminal3D();
      rig.root.position.set(1.08, 0.75, 0.1);
      rig.root.rotation.y = -0.28;
      printerRigRef.current = rig;

      const pBody = new CANNON.Body({
        mass: 2.6,
        shape: new CANNON.Box(new CANNON.Vec3(0.44, 0.46, 0.52)),
        position: new CANNON.Vec3(1.08, 0.75, 0.1),
        linearDamping: 0.35,
        angularDamping: 0.45,
      });
      pBody.quaternion.setFromEuler(0, -0.28, 0);
      rig.root.children.forEach((child) => {
        child.position.y -= 0.46;
      });
      newParts.push({ mesh: rig.root, body: pBody, isPrinter: true });
    }

    if (!hasPrinterMachine) {
      printerRigRef.current = null;
    }

    for (const part of newParts) {
      scene.add(part.mesh);
      world.addBody(part.body);
    }
    partsRef.current = newParts;
  }, [activeProduct.id, resetSignal]);

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 w-full h-full bg-white select-none touch-none ${
        isHoveringGreenBtn
          ? 'cursor-pointer'
          : isDragging
          ? 'cursor-grabbing'
          : isHoveringProduct
          ? 'cursor-grab'
          : 'cursor-default'
      }`}
    />
  );
}
