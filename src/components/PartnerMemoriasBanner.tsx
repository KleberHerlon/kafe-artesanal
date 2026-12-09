import React from 'react';
import { ExternalLink, BookHeart } from 'lucide-react';

export const PartnerMemoriasBanner: React.FC = () => {
  return (
    <section
      aria-label="Convite Gratuito para o Memórias"
      className="parchment-grain bg-[#F7F2E8] py-14 text-[#1E140E]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-[#C98A4B]/35 bg-[#1A110C] p-7 text-[#F7F2E8] shadow-2xl sm:p-10">
          <div
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(180,83,9,0.28) 0%, transparent 70%)',
            }}
            aria-hidden="true"
          />

          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              {/* Selo de Cera inspirado no Memórias */}
              <div
                className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-[#DFA566]/35 bg-[#2A1910] shadow-inner"
                aria-hidden="true"
              >
                <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none">
                  <path
                    d="M32 6C37 6 40 9.5 44.5 10.5C49 11.5 53 14.5 54 19C55 23.5 58 27 58 32C58 37 55 40.5 54 45C53 49.5 49 52.5 44.5 53.5C40 54.5 37 58 32 58C27 58 24 54.5 19.5 53.5C15 52.5 11 49.5 10 45C9 40.5 6 37 6 32C6 27 9 23.5 10 19C11 14.5 15 11.5 19.5 10.5C24 9.5 27 6 32 6Z"
                    fill="#9E4229"
                    stroke="#DFA566"
                    strokeOpacity="0.65"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="17"
                    stroke="#F7F2E8"
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                  />
                  <text
                    x="32"
                    y="39"
                    textAnchor="middle"
                    fill="#F7F2E8"
                    fontFamily="Georgia, serif"
                    fontSize="22"
                    fontWeight="700"
                  >
                    M
                  </text>
                </svg>
              </div>

              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8CA46B]/40 bg-[#4E6137]/35 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D6E3C3]">
                  <BookHeart className="h-3 w-3" />
                  Convite Especial · 100% Gratuito
                </span>
                <h2 className="mt-2.5 font-serif text-3xl font-semibold text-[#F7F2E8] sm:text-4xl">
                  Toda boa memória começa ao redor de um bom café.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#F7F2E8]/80">
                  Você está convidado a conhecer e usar o{' '}
                  <strong className="text-[#DFA566]">Memórias</strong> — nosso
                  acervo digital herdável de histórias reais de vida com{' '}
                  <strong className="text-[#D6E3C3]">
                    acesso totalmente grátis, sem mensalidade, anúncios ou
                    algoritmos
                  </strong>
                  . Escreva suas lembranças e convide quem viveu com você.
                </p>
              </div>
            </div>

            <a
              href="https://memorias.relatos.workers.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#C98A4B] px-6 py-3.5 text-sm font-bold text-[#140D09] shadow-lg transition hover:bg-[#DFA566] active:scale-[0.99]"
            >
              <span>Aceitar convite grátis</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
