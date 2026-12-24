import { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Play, Printer, RotateCcw, Ruler } from 'lucide-react';
import { PRODUCTS, type RollSizeOption } from './data/products';
import { SplashScreen } from './components/SplashScreen';
import { Navbar } from './components/Navbar';
import { WhiteRoomCanvas, type PrinterState } from './components/WhiteRoomCanvas';
import { ProductDetailsModal } from './components/ProductDetailsModal';
import { ReceiptViewerModal } from './components/ReceiptViewerModal';

export function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [printerState, setPrinterState] = useState<PrinterState>('idle');

  const activeProduct = PRODUCTS[activeIndex];
  const defaultRollSizes = PRODUCTS.find((p) => p.id === 'rolo-fatura')?.sizes ?? [];
  const [selectedRollSize, setSelectedRollSize] = useState<RollSizeOption>(defaultRollSizes[0]);

  const handleSelectProduct = (index: number) => {
    setActiveIndex(index);
    setPrinterState('idle');
  };

  const handleReset = () => {
    setPrinterState('idle');
    setResetSignal((s) => s + 1);
  };

  const handlePrinterGreenClick = useCallback(() => {
    setPrinterState((prev) => {
      if (prev === 'loaded' || prev === 'printed') return 'printing';
      if (prev === 'idle') return 'loading';
      return prev;
    });
  }, []);

  const handleRollLoaded = useCallback(() => {
    setPrinterState('loaded');
  }, []);

  const handlePrintComplete = useCallback(() => {
    setPrinterState('printed');
  }, []);

  const handleReceiptClick = useCallback(() => {
    setReceiptModalOpen(true);
    setPrinterState('loaded');
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-white select-none">
      {/* 3D Splash Screen */}
      <AnimatePresence>
        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      </AnimatePresence>

      {/* Borderless Full-Width White Navbar */}
      <Navbar />

      {/* Full-Bleed White Studio Room with 3D Products & Realistic Physics */}
      <WhiteRoomCanvas
        activeProduct={activeProduct}
        selectedRollSize={activeProduct.id === 'rolo-fatura' ? selectedRollSize : undefined}
        resetSignal={resetSignal}
        printerState={printerState}
        onPrinterGreenClick={handlePrinterGreenClick}
        onReceiptClick={handleReceiptClick}
        onRollLoaded={handleRollLoaded}
        onPrintComplete={handlePrintComplete}
      />

      {/* Subtle Floating Product Title (Top-Left below Navbar, zero overlap on mobile) */}
      <div className="fixed top-[68px] sm:top-24 left-4 right-4 sm:right-auto sm:left-10 z-20 pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeProduct.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#081B5B]">
              {activeProduct.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Desde{' '}
              <span className="font-bold text-[#081B5B]">
                {activeProduct.tiers[activeProduct.tiers.length - 1].priceKz}
              </span>{' '}
              / caixa
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Mobile Horizontal Carousel Dots (frees up right edge for 3D scene) */}
        <nav
          aria-label="Navegação de produtos mobile"
          className="flex sm:hidden items-center gap-2.5 mt-3 pointer-events-auto"
        >
          {PRODUCTS.map((product, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={product.id}
                type="button"
                onClick={() => handleSelectProduct(index)}
                aria-label={`Selecionar ${product.name}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  isActive ? 'w-7 bg-[#081B5B]' : 'w-2 bg-[#111827]/20'
                }`}
              />
            );
          })}
        </nav>

        {/* Clean inline status caption (never a floating overlapping balloon) */}
        <AnimatePresence>
          {(activeProduct.id === 'rolo-fatura' || activeProduct.id === 'rolo-tpa') &&
            printerState !== 'idle' && (
              <motion.p
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-3 inline-flex items-center gap-2 text-[11px] sm:text-xs font-medium text-[#111827]/70"
              >
                <Printer className="w-3.5 h-3.5 shrink-0 text-[#111827]/60" />
                <span>
                  {printerState === 'loading' &&
                    (activeProduct.id === 'rolo-tpa'
                      ? 'A inserir rolo no terminal TPA...'
                      : 'A inserir rolo na impressora POS...')}
                  {printerState === 'loaded' &&
                    (activeProduct.id === 'rolo-tpa'
                      ? 'Pronto: clique no botão verde do TPA para imprimir'
                      : 'Pronto: clique no botão verde do POS para imprimir')}
                  {printerState === 'printing' &&
                    (activeProduct.id === 'rolo-tpa'
                      ? 'A imprimir comprovativo...'
                      : 'A imprimir fatura...')}
                  {printerState === 'printed' &&
                    (activeProduct.id === 'rolo-tpa'
                      ? 'Impresso: toque no papel para retirar e ver tamanhos'
                      : 'Impresso: toque na fatura para retirar e ver tamanhos')}
                </span>
              </motion.p>
            )}
        </AnimatePresence>
      </div>

      {/* Size Selection Menu for Rolo de Fatura */}
      <AnimatePresence>
        {activeProduct.id === 'rolo-fatura' && activeProduct.sizes && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            className="fixed bottom-[82px] left-4 sm:bottom-28 sm:left-10 z-20 bg-white/95 backdrop-blur-md rounded-2xl p-2.5 border border-slate-200/80"
          >
            <div className="flex items-center gap-1.5 px-2 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#111827]/50">
              <Ruler className="w-3 h-3 text-[#111827]/50" />
              <span>Tamanho do Rolo</span>
            </div>
            <div className="flex items-center gap-2">
              {activeProduct.sizes.map((size) => {
                const isSelected = size.id === selectedRollSize.id;
                return (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => setSelectedRollSize(size)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#081B5B] text-white'
                        : 'bg-slate-100 text-[#111827] hover:bg-slate-200'
                    }`}
                  >
                    {size.label}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-Left: "Ver detalhes", "Ver exemplo" & Reset (flat clean buttons, no glow) */}
      <div className="fixed bottom-5 left-4 right-4 sm:right-auto sm:bottom-10 sm:left-10 z-20 flex items-center gap-2.5 sm:gap-3">
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setDetailsOpen(true)}
          className="inline-flex items-center gap-2 px-4 sm:px-6 py-3 sm:py-3.5 rounded-2xl bg-[#081B5B] hover:bg-[#0C2575] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
        >
          <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="sm:hidden">Ver detalhes</span>
          <span className="hidden sm:inline">Ver detalhes do produto</span>
        </motion.button>

        {(activeProduct.id === 'rolo-fatura' || activeProduct.id === 'rolo-tpa') && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              if (printerState === 'idle') {
                setPrinterState('loading');
              } else if (printerState === 'loaded' || printerState === 'printed') {
                setPrinterState('printing');
              }
            }}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-3 sm:py-3.5 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current shrink-0" />
            <span>
              {printerState === 'idle'
                ? 'Ver exemplo'
                : printerState === 'loading'
                ? 'A carregar...'
                : printerState === 'printing'
                ? 'A imprimir...'
                : activeProduct.id === 'rolo-tpa'
                ? 'Imprimir no TPA'
                : 'Imprimir no POS'}
            </span>
          </motion.button>
        )}

        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.92, rotate: -90 }}
          onClick={handleReset}
          title="Repor produto (Física 3D)"
          aria-label="Repor produto"
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white hover:bg-slate-100 text-[#111827] flex items-center justify-center border border-slate-200/80 cursor-pointer shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
        </motion.button>
      </div>

      {/* Desktop Right Side: Carousel Dots */}
      <nav
        aria-label="Navegação de produtos"
        className="hidden sm:flex fixed right-10 top-1/2 -translate-y-1/2 z-20 flex-col items-end gap-4"
      >
        {PRODUCTS.map((product, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={product.id}
              type="button"
              onClick={() => handleSelectProduct(index)}
              aria-label={`Selecionar ${product.name}`}
              className="group flex items-center gap-3 py-1 cursor-pointer focus:outline-none"
            >
              <span
                className={`text-xs font-semibold transition-all duration-200 px-2.5 py-1 rounded-full ${
                  isActive
                    ? 'opacity-100 translate-x-0 bg-[#081B5B]/5 text-[#081B5B]'
                    : 'opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 text-slate-500 bg-white/80'
                }`}
              >
                {product.name}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-3 h-8 bg-[#081B5B]'
                    : 'w-2.5 h-2.5 bg-[#111827]/20 group-hover:bg-[#081B5B]/60 group-hover:scale-125'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Discreet watermark */}
      <a
        href="https://cachiluvia.com"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-1.5 sm:bottom-10 right-4 sm:right-10 z-20 text-[10px] sm:text-[11px] font-medium text-[#111827]/35 hover:text-[#111827]/75 transition-colors"
      >
        Desenvolvido pela @cachiluvia
      </a>

      {/* Suspended Animated Details Panel (Framer Motion) */}
      <ProductDetailsModal
        isOpen={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        product={activeProduct}
        selectedRollSize={activeProduct.id === 'rolo-fatura' ? selectedRollSize : undefined}
        onSelectRollSize={activeProduct.id === 'rolo-fatura' ? setSelectedRollSize : undefined}
      />

      {/* Isolated 3D Torn-Off Receipt Viewer */}
      <ReceiptViewerModal
        isOpen={receiptModalOpen}
        onClose={() => setReceiptModalOpen(false)}
        mode={activeProduct.id === 'rolo-tpa' ? 'tpa' : 'pos'}
        initialSizeId={activeProduct.id === 'rolo-fatura' ? selectedRollSize.id : '57x40'}
      />
    </div>
  );
}

export default App;
