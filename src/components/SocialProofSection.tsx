import React from 'react';
import { Star } from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';

const InstagramIcon: React.FC<{ className?: string }> = ({
  className = 'h-4 w-4',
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

const TESTIMONIALS = [
  {
    name: 'Cliente da Feira Noturna (@admiravelmundonovo00)',
    context: 'Centro da Juventude · Avaliação no Instagram',
    product: 'Café Torrado & Moído na Hora',
    quote:
      'Excelente café, qualidade nota mil, sem misturebas, se preferir ele moe na hora, maravilhoso!! Vale a pena conferir.',
  },
  {
    name: 'Mariana Costa',
    context: 'Feira Noturna Parque da Cidade · SJC',
    product: 'Reserva Heliodora (250g)',
    quote:
      'Provei na barraca do Paulo Cesar e levei na hora. Faz meses que parei de colocar açúcar porque esse café de Heliodora já tem doçura natural.',
  },
  {
    name: 'Rafael Mendes',
    context: 'Retirada no Residencial União + Pix',
    product: 'Combo Ritual da Feira',
    quote:
      'Agora reservo pelo site no Pix e retiro na Rua Francisco Darli Campos ou na feira de terça sem pegar fila. Prático e sempre fresquinho.',
  },
];

export const SocialProofSection: React.FC = () => {
  return (
    <section className="parchment-grain bg-[#F7F2E8] py-20 text-[#1E140E]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#4E6137]">
              Prova Social Real
            </span>
            <h2 className="mt-2 font-serif text-4xl font-semibold text-[#1E140E] sm:text-5xl">
              Quem prova na feira não volta pro mercado
            </h2>
          </div>

          <a
            href={STORE_CONFIG.brand.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-full border border-[#2B1C13]/20 bg-white px-5 py-2.5 text-xs font-semibold text-[#1E140E] shadow-sm transition hover:border-[#9E4229] hover:text-[#9E4229]"
          >
            <InstagramIcon className="h-4 w-4 text-[#9E4229]" />
            <span>Seguir {STORE_CONFIG.brand.instagram}</span>
          </a>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <blockquote
              key={item.name}
              className="flex flex-col justify-between rounded-3xl border border-[#2B1C13]/10 bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex gap-1 text-[#C98A4B]">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#1E140E]/82">
                  “{item.quote}”
                </p>
              </div>
              <footer className="mt-6 border-t border-[#2B1C13]/10 pt-4">
                <p className="font-serif text-lg font-semibold text-[#1E140E]">
                  {item.name}
                </p>
                <p className="text-xs text-[#1E140E]/60">
                  {item.context} ·{' '}
                  <strong className="text-[#4E6137]">{item.product}</strong>
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
};
