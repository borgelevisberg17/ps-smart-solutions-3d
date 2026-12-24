import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, MapPin, Maximize2, PackageCheck, ShieldCheck, X } from 'lucide-react';
import {
  BRAND_CONTACT,
  buildWhatsAppCheckoutUrl,
  type PriceTier,
  type ProductItem,
  type RollSizeOption,
} from '../data/products';
import { ProductMini3D } from './ProductMini3D';

interface ProductDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: ProductItem;
  selectedRollSize?: RollSizeOption;
  onSelectRollSize?: (size: RollSizeOption) => void;
}

const STUDIO_EASE = [0.22, 1, 0.36, 1] as const;
const SPEC_ICONS = [Maximize2, Layers, PackageCheck, ShieldCheck];

function WhatsAppIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`${className} fill-current shrink-0`} aria-hidden="true">
      <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.352.615 4.647 1.784 6.668L2.667 29.333l6.83-1.758A13.27 13.27 0 0 0 16.004 29.333C23.368 29.333 29.333 23.36 29.333 16S23.368 2.667 16.004 2.667Zm7.772 18.826c-.327.92-1.908 1.757-2.646 1.863-.677.098-1.533.14-2.473-.156-.57-.181-1.302-.422-2.24-.827-3.943-1.702-6.518-5.676-6.715-5.939-.197-.263-1.603-2.133-1.603-4.07 0-1.936 1.013-2.888 1.373-3.281.36-.394.786-.492 1.048-.492.262 0 .524.003.753.014.242.012.566-.092.885.675.327.787 1.114 2.724 1.212 2.921.098.197.164.426.033.688-.131.263-.197.427-.393.657-.197.23-.414.513-.59.689-.197.197-.402.41-.173.804.23.394 1.02 1.683 2.19 2.725 1.503 1.34 2.77 1.755 3.163 1.952.393.197.623.164.852-.098.23-.263.983-1.148 1.246-1.541.262-.394.524-.328.885-.197.36.131 2.294 1.082 2.687 1.279.394.197.656.295.754.459.098.164.098.95-.23 1.87Z" />
    </svg>
  );
}

export function ProductDetailsModal({
  isOpen,
  onClose,
  product,
  selectedRollSize,
  onSelectRollSize,
}: ProductDetailsModalProps) {
  const [selectedTierId, setSelectedTierId] = useState<string>(product.tiers[0].id);

  const activeTier: PriceTier =
    product.tiers.find((t) => t.id === selectedTierId) || product.tiers[0];

  const whatsappUrl = buildWhatsAppCheckoutUrl(product, activeTier, selectedRollSize);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="details-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: STUDIO_EASE }}
          onClick={onClose}
          className="fixed inset-0 z-40 flex items-center justify-center bg-white"
        >
          {/* ================= DESKTOP: Full-Screen Studio Split ================= */}
          <div
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            onClick={(e) => e.stopPropagation()}
            className="hidden md:grid relative w-screen h-screen grid-cols-12 overflow-hidden bg-white"
          >
            {/* Left 3D Stage (50% full height) */}
            <motion.div
              initial={{ opacity: 0, x: -28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.38, ease: STUDIO_EASE }}
              className="col-span-6 bg-[#F6F8FB] h-screen overflow-hidden will-change-transform"
            >
              <ProductMini3D product={product} selectedSize={selectedRollSize} />
            </motion.div>

            {/* Right Clean Details Sheet (50% full height, spacious) */}
            <motion.div
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.38, ease: STUDIO_EASE }}
              className="col-span-6 relative bg-white p-12 lg:p-16 flex flex-col justify-between gap-8 h-screen overflow-y-auto overscroll-contain no-scrollbar will-change-transform"
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar detalhes"
                className="absolute top-6 right-6 z-20 w-9 h-9 rounded-full bg-[#F6F8FB] hover:bg-[#081B5B] text-[#081B5B] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-7">
                {/* Product Header */}
                <div className="pr-10 flex flex-col gap-2">
                  <h2 className="font-display text-3xl font-bold tracking-tight text-[#111827]">
                    {product.name}
                  </h2>
                  <p className="text-sm font-medium text-[#111827]/55">{product.subtitle}</p>
                </div>

                {/* Price Readout + Segmented Quantity Control */}
                <div className="p-5 rounded-2xl bg-[#F6F8FB] flex flex-col gap-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-medium text-[#111827]/55">
                      Preço ({activeTier.label})
                    </span>
                    <motion.span
                      key={activeTier.priceKz}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="font-display text-2xl font-extrabold text-[#111827]"
                    >
                      {activeTier.priceKz}
                    </motion.span>
                  </div>

                  {/* Segmented Pill Selector */}
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white border border-[#E5E9F2]">
                    {product.tiers.map((tier) => {
                      const active = tier.id === activeTier.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setSelectedTierId(tier.id)}
                          className={`relative py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer z-10 ${
                            active ? 'text-white' : 'text-[#081B5B]/75 hover:text-[#081B5B]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="desktop-tier-pill"
                              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                              className="absolute inset-0 rounded-lg bg-[#081B5B] -z-10"
                            />
                          )}
                          <span>{tier.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Size Selector (Rolo de Fatura) */}
                {product.sizes && selectedRollSize && onSelectRollSize && (
                  <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#F6F8FB] w-fit">
                    {product.sizes.map((size) => {
                      const active = size.id === selectedRollSize.id;
                      return (
                        <button
                          key={size.id}
                          type="button"
                          onClick={() => onSelectRollSize(size)}
                          className={`relative px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer z-10 ${
                            active ? 'text-white' : 'text-[#081B5B]/75 hover:text-[#081B5B]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="desktop-size-pill"
                              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                              className="absolute inset-0 rounded-lg bg-[#2563EB] -z-10"
                            />
                          )}
                          <span>{size.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Clean Description & Generous Specs */}
                <p className="text-sm text-[#111827]/75 leading-relaxed">
                  {product.description}
                </p>

                <div className="grid grid-cols-2 gap-x-6 gap-y-3 pt-1">
                  {product.specs.map((spec, idx) => {
                    const Icon = SPEC_ICONS[idx % SPEC_ICONS.length];
                    return (
                      <div
                        key={spec}
                        className="text-xs text-[#111827]/75 flex items-center gap-2.5 leading-relaxed"
                      >
                        <Icon className="w-3.5 h-3.5 text-[#111827]/55 shrink-0" />
                        <span>{spec}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Footer */}
              <div className="pt-6 border-t border-[#E5E9F2] flex items-center justify-between gap-5">
                <div className="flex items-start gap-2 text-xs text-[#111827]/60 leading-relaxed">
                  <MapPin className="w-3.5 h-3.5 text-[#111827]/45 shrink-0 mt-0.5" />
                  <span>{BRAND_CONTACT.address}</span>
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-sm transition-colors shrink-0"
                >
                  <WhatsAppIcon className="w-5 h-5" />
                  <span>Encomendar via WhatsApp</span>
                </a>
              </div>
            </motion.div>
          </div>

          {/* ================= MOBILE: Fullscreen 3D Preview + Bottom Gradient Sheet ================= */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="md:hidden fixed inset-0 bg-white overflow-hidden"
          >
            {/* Fullscreen Interactive 3D Product Preview */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.4, ease: STUDIO_EASE }}
              className="absolute inset-0 w-full h-full"
            >
              <ProductMini3D product={product} selectedSize={selectedRollSize} mobileLayout />
            </motion.div>

            {/* Floating Close Button at Top-Right */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar detalhes"
              className="fixed top-5 right-5 z-30 w-10 h-10 rounded-full bg-white/90 backdrop-blur text-[#081B5B] shadow-md flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Fixed Bottom Sheet with Smooth Transparent-to-White Top Gradient */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.38, ease: STUDIO_EASE }}
              className="fixed inset-x-0 bottom-0 z-20 pointer-events-auto will-change-transform"
            >
              {/* Invisible-opacity to semi-transparent white to solid white top fade */}
              <div className="h-14 w-full bg-gradient-to-b from-white/0 via-white/75 to-white pointer-events-none" />

              <div className="bg-white px-6 pb-7 pt-1 max-h-[50vh] overflow-y-auto overscroll-contain touch-pan-y no-scrollbar space-y-4">
                <div className="flex items-baseline justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="font-display text-2xl font-bold text-[#111827]">
                      {product.name}
                    </h2>
                    <p className="text-xs font-medium text-[#111827]/55">
                      {product.subtitle}
                    </p>
                  </div>
                  <motion.span
                    key={activeTier.priceKz}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="font-display text-xl font-extrabold text-[#111827] shrink-0"
                  >
                    {activeTier.priceKz}
                  </motion.span>
                </div>

                {/* Mobile Segmented Quantity Control */}
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F6F8FB]">
                  {product.tiers.map((tier) => {
                    const active = tier.id === activeTier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setSelectedTierId(tier.id)}
                        className={`relative py-2 px-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer z-10 ${
                          active ? 'text-white' : 'text-[#081B5B]/75'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="mobile-tier-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-[#081B5B] -z-10"
                          />
                        )}
                        <span>{tier.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Mobile Size Selector (Rolo de Fatura) */}
                {product.sizes && selectedRollSize && onSelectRollSize && (
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F6F8FB]">
                    {product.sizes.map((size) => {
                      const active = size.id === selectedRollSize.id;
                      return (
                        <button
                          key={size.id}
                          type="button"
                          onClick={() => onSelectRollSize(size)}
                          className={`relative py-1.5 px-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer z-10 ${
                            active ? 'text-white' : 'text-[#081B5B]/75'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="mobile-size-pill"
                              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                              className="absolute inset-0 rounded-lg bg-[#2563EB] -z-10"
                            />
                          )}
                          <span>{size.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <p className="text-xs text-[#111827]/75 leading-relaxed">
                  {product.description}
                </p>

                <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                  {product.specs.map((spec, idx) => {
                    const Icon = SPEC_ICONS[idx % SPEC_ICONS.length];
                    return (
                      <div
                        key={spec}
                        className="text-[11px] text-[#111827]/70 flex items-center gap-2 leading-relaxed"
                      >
                        <Icon className="w-3.5 h-3.5 text-[#111827]/55 shrink-0" />
                        <span>{spec}</span>
                      </div>
                    );
                  })}
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-sm transition-colors"
                >
                  <WhatsAppIcon className="w-5 h-5" />
                  <span>Encomendar via WhatsApp</span>
                </a>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
