import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookHeart, ExternalLink, X } from 'lucide-react';

const DISMISS_KEY = 'kafe_memorias_invite_dismissed';

interface MemoriasInviteCardProps {
  introFinished: boolean;
}

export const MemoriasInviteCard: React.FC<MemoriasInviteCardProps> = ({
  introFinished,
}) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!introFinished) return;
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === '1') {
        return;
      }
    } catch {
      // ignora caso sessionStorage esteja indisponível
    }

    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 2200);

    return () => window.clearTimeout(timer);
  }, [introFinished]);

  const handleDismiss = () => {
    setVisible(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignora
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          aria-label="Convite gratuito para conhecer o Memórias"
          className="fixed right-3 bottom-3 left-3 z-40 sm:left-auto sm:right-5 sm:bottom-5 sm:w-[370px]"
        >
          <div className="relative overflow-hidden rounded-3xl border border-[#DFA566]/45 bg-[#19110C]/97 p-5 text-[#F7F2E8] shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-md">
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Fechar convite do Memórias"
              className="absolute top-3.5 right-3.5 rounded-full border border-[#F7F2E8]/15 p-1.5 text-[#F7F2E8]/65 transition hover:border-[#DFA566] hover:text-[#DFA566]"
            >
              <X className="h-3.5 w-3.5" />
            </button>

            <div className="flex items-start gap-3.5 pr-6">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#DFA566]/40 bg-[#2A1910]"
                aria-hidden="true"
              >
                <svg viewBox="0 0 64 64" className="h-9 w-9" fill="none">
                  <path
                    d="M32 6C37 6 40 9.5 44.5 10.5C49 11.5 53 14.5 54 19C55 23.5 58 27 58 32C58 37 55 40.5 54 45C53 49.5 49 52.5 44.5 53.5C40 54.5 37 58 32 58C27 58 24 54.5 19.5 53.5C15 52.5 11 49.5 10 45C9 40.5 6 37 6 32C6 27 9 23.5 10 19C11 14.5 15 11.5 19.5 10.5C24 9.5 27 6 32 6Z"
                    fill="#9E4229"
                    stroke="#DFA566"
                    strokeOpacity="0.65"
                    strokeWidth="1.5"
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

              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#4E6137]/45 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#D6E3C3] border border-[#8CA46B]/35">
                  <BookHeart className="h-3 w-3" />
                  Convite Especial · 100% Grátis
                </span>
                <h3 className="mt-1.5 font-serif text-xl font-semibold leading-snug text-[#F7F2E8]">
                  Um convite gratuito para você
                </h3>
              </div>
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-[#F7F2E8]/82">
              Todo visitante do Kafé é convidado a conhecer o{' '}
              <strong className="text-[#DFA566]">Memórias</strong>: guarde
              histórias reais da sua família num acervo digital herdável.{' '}
              <strong className="text-[#D6E3C3]">Totalmente grátis</strong>, sem
              curtidas ou anúncios.
            </p>

            <div className="mt-4 flex items-center gap-2.5">
              <a
                href="https://memorias.relatos.workers.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#C98A4B] px-4 py-2.5 text-xs font-bold text-[#140D09] shadow-md transition hover:bg-[#DFA566]"
              >
                <span>Acessar Memórias Grátis</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={handleDismiss}
                className="rounded-full border border-[#F7F2E8]/15 px-3.5 py-2.5 text-xs font-medium text-[#F7F2E8]/70 transition hover:text-[#F7F2E8]"
              >
                Agora não
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
