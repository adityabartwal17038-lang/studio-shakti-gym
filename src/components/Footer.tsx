import { STUDIO_LOCATION } from '../data/studioCatalog';

interface FooterProps {
  onOpenPortal: () => void;
}

export function Footer({ onOpenPortal }: FooterProps) {
  return (
    <footer className="bg-[#28352B] text-[#DAD7CD] border-t border-[#F5F1E8]/10 py-14">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <p className="font-display text-2xl text-[#F5F1E8]">STUDIO SHAKTI</p>
          <p className="text-xs text-[#A3B18A] mt-1">
            Strength Within. Power Beyond. · {STUDIO_LOCATION.address}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs">
          <a href="#about" className="hover:text-white transition-colors">
            About
          </a>
          <a href="#services" className="hover:text-white transition-colors">
            Services
          </a>
          <a href="#equipment" className="hover:text-white transition-colors">
            Equipment
          </a>
          <a href="#plans" className="hover:text-white transition-colors">
            Memberships
          </a>
          <a href="#gallery" className="hover:text-white transition-colors">
            Gallery
          </a>
          <button
            type="button"
            onClick={onOpenPortal}
            className="text-[#F5F1E8] underline underline-offset-4 hover:text-[#A3B18A] cursor-pointer"
          >
            Member &amp; Admin Portal
          </button>
        </div>

        <p className="text-xs text-[#DAD7CD]/70">
          © {new Date().getFullYear()} STUDIO SHAKTI. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
