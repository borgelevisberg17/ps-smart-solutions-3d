import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { createReceiptTexture } from '../three/posPrinter';
import { createTPAReceiptTexture } from '../three/tpaTerminal';

export interface ReceiptSizePreset {
  id: string;
  label: string;
  scaleX: number;
  scaleY: number;
}

const POS_RECEIPT_SIZES: ReceiptSizePreset[] = [
  { id: '80x80', label: '80mm × 80m', scaleX: 1.0, scaleY: 1.12 },
  { id: '80x60', label: '80mm × 60m', scaleX: 1.0, scaleY: 0.9 },
  { id: '57x40', label: '57mm × 40m', scaleX: 0.71, scaleY: 0.74 },
];

const TPA_RECEIPT_SIZES: ReceiptSizePreset[] = [
  { id: '57x40', label: '57mm × 40mm', scaleX: 0.74, scaleY: 0.85 },
  { id: '57x30', label: '57mm × 30mm', scaleX: 0.74, scaleY: 0.68 },
  { id: '80x60', label: '80mm × 60m', scaleX: 1.0, scaleY: 0.96 },
];

const STUDIO_EASE = [0.22, 1, 0.36, 1] as const;

interface ReceiptCanvasProps {
  isOpen: boolean;
  mode: 'pos' | 'tpa';
  activeSize: ReceiptSizePreset;
  mobileLayout?: boolean;
}

function IsolatedReceipt3D({
  isOpen,
  mode,
  activeSize,
  mobileLayout = false,
}: ReceiptCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);
  const targetScaleRef = useRef(new THREE.Vector3(activeSize.scaleX, activeSize.scaleY, 1));

  useEffect(() => {
    targetScaleRef.current.set(activeSize.scaleX, activeSize.scaleY, 1);
    const mesh = meshRef.current;
    if (!mesh) return;
    const mat = mesh.material as THREE.MeshPhysicalMaterial;
    const oldMap = mat.map;
    mat.map =
      mode === 'tpa'
        ? createTPAReceiptTexture(activeSize.label)
        : createReceiptTexture(activeSize.label);
    mat.needsUpdate = true;
    oldMap?.dispose();
  }, [activeSize, mode]);

  useEffect(() => {
    if (!isOpen) return;
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);

    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / container.clientHeight,
      0.1,
      30
    );
    if (mobileLayout) {
      camera.position.set(0, -0.05, 3.65);
      camera.lookAt(0, -0.22, 0);
    } else {
      camera.position.set(0, 0.12, 2.75);
    }

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dir = new THREE.DirectionalLight(0xffffff, 1.35);
    dir.position.set(2.2, 3.8, 3.2);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    scene.add(dir);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 10),
      new THREE.ShadowMaterial({ opacity: 0.09 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.95;
    floor.receiveShadow = true;
    scene.add(floor);

    const height = 1.48;
    const geo = new THREE.PlaneGeometry(0.92, height, 1, 28);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const py = pos.getY(i);
      const norm = (py + height / 2) / height;
      const z = Math.sin(norm * Math.PI) * 0.12 - Math.pow(norm - 0.5, 2) * 0.15;
      pos.setZ(i, z);
    }
    geo.computeVertexNormals();

    const tex =
      mode === 'tpa'
        ? createTPAReceiptTexture(activeSize.label)
        : createReceiptTexture(activeSize.label);

    const mat = new THREE.MeshPhysicalMaterial({
      map: tex,
      roughness: 0.38,
      side: THREE.DoubleSide,
      clearcoat: 0.08,
    });

    const receiptMesh = new THREE.Mesh(geo, mat);
    receiptMesh.castShadow = true;
    receiptMesh.scale.set(activeSize.scaleX, activeSize.scaleY, 1);
    scene.add(receiptMesh);
    meshRef.current = receiptMesh;

    let dragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = -0.14;
    let targetRotX = 0.04;

    const domEl = renderer.domElement;
    const onDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      targetRotY += (e.clientX - prevX) * 0.012;
      targetRotX = Math.max(-0.5, Math.min(0.5, targetRotX + (e.clientY - prevY) * 0.008));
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
    const start = performance.now();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = (performance.now() - start) / 1000;

      receiptMesh.scale.lerp(targetScaleRef.current, 0.16);
      receiptMesh.position.y = Math.sin(elapsed * 2.0) * 0.025;
      receiptMesh.rotation.y += (targetRotY - receiptMesh.rotation.y) * 0.1;
      receiptMesh.rotation.x += (targetRotX - receiptMesh.rotation.x) * 0.1;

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
      meshRef.current = null;
    };
  }, [isOpen, mode, mobileLayout]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full bg-white touch-none cursor-grab active:cursor-grabbing"
    />
  );
}

interface ReceiptViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'pos' | 'tpa';
  initialSizeId?: string;
}

export function ReceiptViewerModal({
  isOpen,
  onClose,
  mode,
  initialSizeId,
}: ReceiptViewerModalProps) {
  const presets = mode === 'tpa' ? TPA_RECEIPT_SIZES : POS_RECEIPT_SIZES;
  const [activeSize, setActiveSize] = useState<ReceiptSizePreset>(
    () => presets.find((p) => p.id === initialSizeId) || presets[0]
  );

  useEffect(() => {
    if (isOpen) {
      const list = mode === 'tpa' ? TPA_RECEIPT_SIZES : POS_RECEIPT_SIZES;
      setActiveSize(list.find((p) => p.id === initialSizeId) || list[0]);
    }
  }, [isOpen, mode, initialSizeId]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="receipt-viewer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: STUDIO_EASE }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center md:p-8 bg-white/80 md:bg-[#081B5B]/20"
        >
          {/* ================= DESKTOP: Centered Studio Modal ================= */}
          <motion.div
            key="receipt-desktop-card"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.36, ease: STUDIO_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="hidden md:flex relative w-full max-w-2xl h-[82vh] bg-white rounded-3xl shadow-[0_32px_90px_-18px_rgba(8,27,91,0.28)] overflow-hidden flex-col"
          >
            <div className="px-6 py-4 flex items-center justify-between bg-white z-10">
              <h3 className="font-display text-lg font-bold text-[#081B5B]">
                {mode === 'tpa' ? 'Comprovativo Multicaixa 3D' : 'Fatura Térmica 3D'}
              </h3>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar fatura"
                className="w-9 h-9 rounded-full bg-[#F6F8FB] hover:bg-[#081B5B] text-[#081B5B] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 w-full min-h-0">
              <IsolatedReceipt3D isOpen={isOpen} mode={mode} activeSize={activeSize} />
            </div>

            <div className="px-6 py-4 bg-[#F6F8FB] flex items-center justify-between gap-3">
              <span className="text-xs font-bold text-[#081B5B]/70">Tamanho da Fatura</span>

              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white border border-[#E5E9F2]">
                {presets.map((preset) => {
                  const active = preset.id === activeSize.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setActiveSize(preset)}
                      className={`relative px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer z-10 ${
                        active ? 'text-white' : 'text-[#081B5B]/75 hover:text-[#081B5B]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="receipt-desktop-size"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-[#081B5B] -z-10"
                        />
                      )}
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* ================= MOBILE: Full-Page 3D + Bottom Gradient Sheet ================= */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="md:hidden fixed inset-0 bg-white overflow-hidden"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.36, ease: STUDIO_EASE }}
              className="absolute inset-0 w-full h-full"
            >
              <IsolatedReceipt3D
                isOpen={isOpen}
                mode={mode}
                activeSize={activeSize}
                mobileLayout
              />
            </motion.div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar fatura"
              className="fixed top-5 right-5 z-30 w-10 h-10 rounded-full bg-white/90 backdrop-blur text-[#081B5B] shadow-md flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.38, ease: STUDIO_EASE }}
              className="fixed inset-x-0 bottom-0 z-20"
            >
              <div className="h-20 w-full bg-gradient-to-b from-white/0 via-white/80 to-white pointer-events-none" />

              <div className="bg-white px-6 pb-8 pt-2 space-y-4">
                <div className="space-y-1">
                  <h3 className="font-display text-xl font-bold text-[#111827]">
                    {mode === 'tpa' ? 'Comprovativo Multicaixa 3D' : 'Fatura Térmica 3D'}
                  </h3>
                  <p className="text-xs text-[#111827]/55 font-medium">
                    Arraste a fatura para rodar · Selecione o tamanho
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[#F6F8FB] border border-[#E5E9F2]">
                  {presets.map((preset) => {
                    const active = preset.id === activeSize.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setActiveSize(preset)}
                        className={`relative py-2.5 px-2 rounded-xl text-xs font-bold transition-colors cursor-pointer z-10 ${
                          active ? 'text-white' : 'text-[#081B5B]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="receipt-mobile-size"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-[#081B5B] shadow-sm -z-10"
                          />
                        )}
                        <span>{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
