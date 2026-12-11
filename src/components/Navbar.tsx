import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { MagneticButton } from './MotionPrimitives';

interface NavbarProps {
  onOpenPortal: () => void;
  isSignedIn: boolean;
  isAdmin: boolean;
  onNavigateHome: () => void;
}

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Equipment', href: '#equipment' },
  { label: 'Plans', href: '#plans' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ onOpenPortal, isSignedIn, isAdmin, onNavigateHome }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    onNavigateHome();
    setTimeout(() => {
      const target = document.querySelector(href);
      target?.scrollIntoView({ behavior: 'smooth' });
    }, 40);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#F5F1E8]/92 backdrop-blur-md border-b border-[#DAD7CD] text-[#28352B] py-3.5'
          : 'bg-gradient-to-b from-[#28352B]/70 to-transparent text-[#F5F1E8] py-5'
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 lg:px-12">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('#hero');
          }}
          className="font-display text-2xl font-semibold tracking-wide whitespace-nowrap shrink-0"
        >
          STUDIO SHAKTI
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.href);
              }}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-full after:origin-left after:scale-x-0 after:transition-transform after:duration-300 hover:after:scale-x-100 ${
                scrolled
                  ? 'text-[#28352B]/80 hover:text-[#28352B] after:bg-[#344E41]'
                  : 'text-[#F5F1E8]/90 hover:text-[#FFFFFF] after:bg-[#F5F1E8]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action + mobile drawer button */}
        <div className="flex items-center gap-3 shrink-0">
          <MagneticButton
            onClick={onOpenPortal}
            className={`hidden sm:inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium transition-colors ${
              scrolled
                ? 'bg-[#344E41] text-[#F5F1E8] hover:bg-[#28352B]'
                : 'bg-[#F5F1E8] text-[#28352B] hover:bg-white'
            }`}
          >
            {isSignedIn ? (isAdmin ? 'Admin Console' : 'Member Portal') : 'Member Portal'}
          </MagneticButton>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#F5F1E8] text-[#28352B] border-b border-[#DAD7CD] px-6 py-6 space-y-4">
          <div className="flex flex-col space-y-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.href);
                }}
                className="py-2 text-base font-medium border-b border-[#DAD7CD]/60"
              >
                {item.label}
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenPortal();
            }}
            className="w-full rounded-full bg-[#344E41] py-3 text-sm font-medium text-[#F5F1E8] cursor-pointer"
          >
            {isSignedIn ? (isAdmin ? 'Open Admin Console' : 'Open Member Portal') : 'Member & Admin Portal'}
          </button>
        </div>
      )}
    </header>
  );
}
