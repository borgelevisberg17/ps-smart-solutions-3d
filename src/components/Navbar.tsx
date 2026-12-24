import { Mail, Phone } from 'lucide-react';
import { BRAND_CONTACT } from '../data/products';

export function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-30 w-full bg-white">
      <div className="w-full px-6 sm:px-10 h-16 sm:h-20 flex items-center justify-between">
        {/* Left: Exact P&S Logo only */}
        <a
          href="#top"
          className="flex items-center group focus:outline-none"
          aria-label="P & S"
        >
          <img
            src="/logo-ps-mark.png"
            alt="P & S"
            className="h-7 sm:h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </a>

        {/* Right: Phone & Email */}
        <div className="flex items-center gap-4 sm:gap-7 text-xs sm:text-sm font-medium text-[#111827]">
          <a
            href={`tel:+244${BRAND_CONTACT.phones[0].replace(/\s+/g, '')}`}
            className="flex items-center gap-2 hover:opacity-65 transition-opacity"
          >
            <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#111827]/70 shrink-0" />
            <span className="whitespace-nowrap">
              {BRAND_CONTACT.phones[0]}
              <span className="hidden md:inline text-[#111827]/30 mx-2">|</span>
              <span className="hidden md:inline">{BRAND_CONTACT.phones[1]}</span>
            </span>
          </a>

          <a
            href={`mailto:${BRAND_CONTACT.email}`}
            className="flex items-center gap-2 hover:opacity-65 transition-opacity"
          >
            <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#111827]/70 shrink-0" />
            <span className="hidden sm:inline whitespace-nowrap">{BRAND_CONTACT.email}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
