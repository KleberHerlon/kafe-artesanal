import React from 'react';
import { MessageCircle, MapPin, RotateCcw, Lock } from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import { KafeLogo } from './KafeLogo';

const InstagramIcon: React.FC<{ className?: string }> = ({
  className = 'h-3.5 w-3.5',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

interface FooterProps {
  onReplayIntro: () => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onReplayIntro,
  onOpenAdmin,
}) => {
  return (
    <footer className="border-t border-[#C98A4B]/20 bg-[#120B07] py-14 text-[#F7F2E8]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 md:grid-cols-12">
        <div className="md:col-span-5">
          <KafeLogo variant="horizontal" theme="dark" size="md" />
          <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#F7F2E8]/70">
            Café artesanal 100% Arábica colhido à mão em Heliodora (Sul de Minas
            Gerais), seco ao sol no terreiro e torrado em pequenos lotes. Produção
            e curadoria de <strong>{STORE_CONFIG.brand.owner}</strong>.
          </p>
          <button
            type="button"
            onClick={onReplayIntro}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#DFA566] hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Rever animação Pé de Café → Semente → Xícara</span>
          </button>
        </div>

        <div className="space-y-2.5 text-xs md:col-span-3">
          <p className="font-semibold uppercase tracking-[0.2em] text-[#C98A4B]">
            Navegação
          </p>
          <ul className="space-y-2 text-[#F7F2E8]/75">
            <li>
              <a href="#quiz-sommelier" className="hover:text-[#DFA566]">
                Sommelier de Bolso
              </a>
            </li>
            <li>
              <a href="#catalogo" className="hover:text-[#DFA566]">
                Cafés & Combos
              </a>
            </li>
            <li>
              <a href="#origem" className="hover:text-[#DFA566]">
                Produção Artesanal
              </a>
            </li>
            <li>
              <a href="#feiras" className="hover:text-[#DFA566]">
                Endereços das Feiras
              </a>
            </li>
            <li>
              <a
                href="https://memorias.relatos.workers.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#DFA566] hover:underline"
              >
                Parceiro: Memórias ↗
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-3 text-xs md:col-span-4">
          <p className="font-semibold uppercase tracking-[0.2em] text-[#C98A4B]">
            Atendimento, Pix & Retirada
          </p>
          <div className="flex items-start gap-2 text-[#F7F2E8]/80">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8CA46B]" />
            <span>
              São José dos Campos - SP · Feiras: Centro da Juventude (Ter) &amp;
              Jd. Satélite (Dom)
            </span>
          </div>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <a
              href={STORE_CONFIG.brand.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C98A4B]/30 px-3.5 py-2 font-semibold text-[#F7F2E8] transition hover:border-[#DFA566] hover:text-[#DFA566]"
            >
              <InstagramIcon className="h-3.5 w-3.5" />
              <span>{STORE_CONFIG.brand.instagram}</span>
            </a>
            <a
              href={`https://wa.me/${STORE_CONFIG.contact.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#8CA46B]/40 bg-[#4E6137]/25 px-3.5 py-2 font-semibold text-[#D6E3C3] transition hover:bg-[#4E6137]/45"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>{STORE_CONFIG.contact.whatsappDisplay}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-[#F7F2E8]/10 px-4 pt-6 text-[11px] text-[#F7F2E8]/45 sm:px-6">
        <span>
          © {new Date().getFullYear()} Kafé — Café Artesanal ·{' '}
          {STORE_CONFIG.brand.owner} · Heliodora-MG.
        </span>
        <button
          type="button"
          onClick={onOpenAdmin}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#F7F2E8]/12 px-3 py-1 text-[11px] text-[#F7F2E8]/60 transition hover:border-[#C98A4B]/50 hover:text-[#DFA566]"
        >
          <Lock className="h-3 w-3" />
          <span>Área Admin</span>
        </button>
      </div>
    </footer>
  );
};
