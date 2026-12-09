import React, { useEffect, useState } from 'react';
import { ShoppingBag, RotateCcw, Menu, X, MapPin, BookHeart } from 'lucide-react';
import { KafeLogo } from './KafeLogo';
import { useCart } from '../context/CartContext';

interface NavbarProps {
  onReplayIntro: () => void;
}

const NAV_LINKS = [
  { href: '#quiz-sommelier', label: 'Sommelier' },
  { href: '#catalogo', label: 'Cafés' },
  { href: '#origem', label: 'Produção Artesanal' },
  { href: '#feiras', label: 'Feiras' },
];

export const Navbar: React.FC<NavbarProps> = ({ onReplayIntro }) => {
  const { totalItems, openDrawer } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-[#C98A4B]/20 bg-[#140D09]/92 py-3 shadow-lg backdrop-blur-md'
          : 'bg-gradient-to-b from-[#140D09]/85 to-transparent py-4'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6">
        <a
          href="#topo"
          className="focus:outline-none"
          aria-label="Kafé Café Artesanal — Início"
        >
          <KafeLogo variant="horizontal" theme="dark" size="sm" />
        </a>

        {/* Navegação Desktop */}
        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#F7F2E8]/80 transition hover:text-[#DFA566]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Ações */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onReplayIntro}
            title="Rever animação de entrada"
            className="hidden items-center gap-1.5 rounded-full border border-[#C98A4B]/25 bg-[#1E140E]/80 px-3 py-1.5 text-xs font-medium text-[#F7F2E8]/75 transition hover:border-[#DFA566] hover:text-[#DFA566] sm:inline-flex"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Rever ritual</span>
          </button>

          <a
            href="https://memorias.relatos.workers.dev/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-full border border-[#8CA46B]/40 bg-[#4E6137]/30 px-3 py-1.5 text-xs font-semibold text-[#D6E3C3] transition hover:border-[#DFA566] hover:text-[#DFA566] sm:inline-flex"
          >
            <BookHeart className="h-3.5 w-3.5 text-[#8CA46B]" />
            <span>Memórias · Grátis ↗</span>
          </a>

          <a
            href="#feiras"
            className="hidden items-center gap-1.5 rounded-full border border-[#F7F2E8]/20 bg-[#1E140E]/70 px-3 py-1.5 text-xs font-medium text-[#F7F2E8]/85 transition hover:border-[#DFA566] lg:inline-flex"
          >
            <MapPin className="h-3.5 w-3.5 text-[#DFA566]" />
            <span>Barraca na Feira</span>
          </a>

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Abrir sacola de pedidos"
            className="relative inline-flex items-center gap-2 rounded-full bg-[#C98A4B] px-4 py-2 text-xs font-semibold text-[#140D09] shadow-md transition hover:bg-[#DFA566] active:scale-[0.98]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Sacola</span>
            {totalItems > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#140D09] px-1.5 text-[11px] font-bold text-[#DFA566]">
                {totalItems}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex rounded-lg border border-[#F7F2E8]/15 p-2 text-[#F7F2E8] md:hidden"
            aria-label="Abrir menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileOpen && (
        <div className="border-t border-[#C98A4B]/20 bg-[#140D09]/98 px-6 py-5 backdrop-blur-md md:hidden">
          <div className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-base font-medium text-[#F7F2E8]/90 hover:text-[#DFA566]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="https://memorias.relatos.workers.dev/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#D6E3C3] hover:text-[#DFA566]"
            >
              <BookHeart className="h-4 w-4 text-[#8CA46B]" />
              <span>Convite Memórias · 100% Grátis ↗</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onReplayIntro();
              }}
              className="mt-1 inline-flex items-center gap-2 text-sm text-[#C98A4B]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Rever animação do café</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
