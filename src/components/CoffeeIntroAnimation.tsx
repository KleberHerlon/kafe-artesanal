import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { KafeLogo } from './KafeLogo';

interface CoffeeIntroAnimationProps {
  onComplete: () => void;
}

type ActIndex = 0 | 1 | 2 | 3;

const ACT_CAPTIONS: Record<ActIndex, { step: string; label: string }> = {
  0: { step: '01', label: 'Da lavoura em Heliodora · MG' },
  1: { step: '02', label: 'Semente 100% Arábica · Torra Artesanal' },
  2: { step: '03', label: 'Do nosso terreiro à sua xícara' },
  3: { step: '04', label: 'Kafé — Café Artesanal' },
};

export const CoffeeIntroAnimation: React.FC<CoffeeIntroAnimationProps> = ({
  onComplete,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [act, setAct] = useState<ActIndex>(0);
  const [exiting, setExiting] = useState(false);

  const triggerExit = React.useCallback(() => {
    setExiting(true);
    window.setTimeout(() => {
      onComplete();
    }, 550);
  }, [onComplete]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        triggerExit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerExit]);

  useEffect(() => {
    if (prefersReducedMotion) {
      setAct(3);
      const t = window.setTimeout(triggerExit, 900);
      return () => window.clearTimeout(t);
    }

    const t1 = window.setTimeout(() => setAct(1), 1500);
    const t2 = window.setTimeout(() => setAct(2), 2950);
    const t3 = window.setTimeout(() => setAct(3), 4350);
    const t4 = window.setTimeout(triggerExit, 5450);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [prefersReducedMotion, triggerExit]);

  return (
    <motion.div
      initial={{ y: 0, opacity: 1 }}
      animate={exiting ? { y: '-100%', opacity: 0.96 } : { y: 0, opacity: 1 }}
      transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden bg-[#120B07] px-6 py-8 text-[#F7F2E8]"
      role="dialog"
      aria-label="Animação de apresentação Kafé Artesanal"
    >
      {/* Brilho radial quente de torrefação */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 46%, rgba(201, 138, 75, 0.14) 0%, rgba(78, 97, 55, 0.05) 36%, rgba(18, 11, 7, 0.95) 75%)',
        }}
      />

      {/* Topo: selo discreto + botão Pular */}
      <div className="relative z-10 flex w-full max-w-4xl items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C98A4B]/80">
          Heliodora · Sul de Minas
        </span>
        <button
          type="button"
          onClick={triggerExit}
          className="group inline-flex items-center gap-1.5 rounded-full border border-[#C98A4B]/30 bg-[#1E140E]/70 px-4 py-1.5 text-xs font-medium text-[#F7F2E8]/85 transition hover:border-[#DFA566] hover:text-[#DFA566] focus:outline-none focus:ring-2 focus:ring-[#DFA566]/50"
        >
          <span>Pular introdução</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* Palco Central — Traço Contínuo */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        <div className="relative flex h-[280px] w-[320px] items-center justify-center sm:h-[310px] sm:w-[380px]">
          <AnimatePresence mode="wait">
            {/* ATO 1: PÉ DE CAFÉ */}
            {act === 0 && (
              <motion.svg
                key="act-plant"
                viewBox="0 0 360 280"
                className="h-full w-full"
                fill="none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.35 }}
              >
                <defs>
                  <filter id="glow-copper-1" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="2.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Linha contínua: solo -> caule -> galho */}
                <motion.path
                  d="M 105 228 Q 180 222 255 228 M 180 225 C 180 185, 174 150, 182 110 C 186 85, 184 62, 178 44"
                  stroke="#DFA566"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  filter="url(#glow-copper-1)"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, ease: 'easeInOut' }}
                />

                {/* Folha esquerda inferior + nervura */}
                <motion.path
                  d="M 178 168 C 148 166, 122 146, 114 126 C 142 124, 166 140, 178 168 Z"
                  stroke="#8CA46B"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.32 }}
                />
                <motion.path
                  d="M 174 164 C 154 152, 136 140, 120 130"
                  stroke="#8CA46B"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.4, delay: 0.5 }}
                />

                {/* Folha direita média + nervura */}
                <motion.path
                  d="M 181 132 C 214 128, 240 108, 248 88 C 220 86, 194 104, 181 132 Z"
                  stroke="#8CA46B"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.48 }}
                />
                <motion.path
                  d="M 185 128 C 206 116, 224 104, 242 92"
                  stroke="#8CA46B"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.4, delay: 0.65 }}
                />

                {/* Folha superior */}
                <motion.path
                  d="M 180 78 C 158 72, 146 52, 152 34 C 170 40, 182 58, 180 78 Z"
                  stroke="#8CA46B"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.55, delay: 0.62 }}
                />

                {/* Frutos cereja de café pendentes */}
                <motion.path
                  d="M 181 142 C 194 146, 198 158, 196 164"
                  stroke="#DFA566"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.35, delay: 0.78 }}
                />
                <motion.ellipse
                  cx="197"
                  cy="172"
                  rx="8"
                  ry="10"
                  stroke="#C96446"
                  strokeWidth="2.2"
                  fill="rgba(158, 66, 41, 0.25)"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.35, delay: 0.92 }}
                />
                <motion.ellipse
                  cx="166"
                  cy="120"
                  rx="7.5"
                  ry="9.5"
                  stroke="#C96446"
                  strokeWidth="2.2"
                  fill="rgba(158, 66, 41, 0.25)"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.35, delay: 0.85 }}
                />
              </motion.svg>
            )}

            {/* ATO 2: SEMENTE / GRÃO DE CAFÉ */}
            {act === 1 && (
              <motion.svg
                key="act-bean"
                viewBox="0 0 360 280"
                className="h-full w-full"
                fill="none"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.06 }}
                transition={{ duration: 0.35 }}
              >
                <defs>
                  <filter id="glow-copper-2" x="-25%" y="-25%" width="150%" height="150%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Pulso quente da torra artesanal */}
                <motion.circle
                  cx="180"
                  cy="140"
                  r="76"
                  stroke="#C98A4B"
                  strokeWidth="1"
                  strokeOpacity="0.35"
                  initial={{ scale: 0.65, opacity: 0 }}
                  animate={{ scale: [0.85, 1.15, 1.05], opacity: [0, 0.55, 0.15] }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                />

                {/* Contorno contínuo do grão 100% Arábica */}
                <motion.path
                  d="M 145 198 C 110 176, 102 126, 126 88 C 150 50, 194 42, 224 64 C 254 86, 260 138, 234 176 C 208 214, 172 216, 145 198 Z"
                  stroke="#DFA566"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#glow-copper-2)"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Fenda central em S característica da semente de café */}
                <motion.path
                  d="M 147 194 C 168 172, 162 146, 180 128 C 198 110, 192 84, 218 66"
                  stroke="#F7F2E8"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, delay: 0.38, ease: 'easeInOut' }}
                />

                {/* Folha sutil conectando a origem ao grão */}
                <motion.path
                  d="M 218 66 C 228 48, 248 42, 262 46 C 254 64, 236 70, 218 66 Z"
                  stroke="#8CA46B"
                  strokeWidth="2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.45, delay: 0.7 }}
                />
              </motion.svg>
            )}

            {/* ATO 3: XÍCARA DE CAFÉ FUMEGANTE */}
            {act === 2 && (
              <motion.svg
                key="act-cup"
                viewBox="0 0 360 280"
                className="h-full w-full"
                fill="none"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35 }}
              >
                <defs>
                  <filter id="glow-copper-3" x="-25%" y="-25%" width="150%" height="150%">
                    <feGaussianBlur stdDeviation="2.8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Borda elíptica superior + corpo da xícara + alça contínua */}
                <motion.path
                  d="M 110 128 C 110 116, 238 116, 238 128 C 238 140, 110 140, 110 128 M 110 128 C 112 178, 136 206, 174 206 C 212 206, 236 178, 238 128 M 238 140 C 266 138, 274 162, 256 178 C 244 188, 230 184, 224 180"
                  stroke="#DFA566"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#glow-copper-3)"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Pires elegante */}
                <motion.path
                  d="M 88 214 C 128 228, 220 228, 260 214"
                  stroke="#C98A4B"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.55, delay: 0.45 }}
                />

                {/* 3 fios aromáticos de vapor */}
                <motion.path
                  d="M 148 108 C 140 90, 158 76, 148 56"
                  stroke="#F7F2E8"
                  strokeOpacity="0.85"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.9 }}
                  transition={{ duration: 0.65, delay: 0.55 }}
                />
                <motion.path
                  d="M 174 104 C 165 82, 185 66, 174 42"
                  stroke="#DFA566"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.62 }}
                />
                <motion.path
                  d="M 200 108 C 192 90, 210 76, 200 56"
                  stroke="#F7F2E8"
                  strokeOpacity="0.85"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.9 }}
                  transition={{ duration: 0.65, delay: 0.7 }}
                />
              </motion.svg>
            )}

            {/* ATO 4: REVELAÇÃO DO NOVO LOGO KAFÉ */}
            {act === 3 && (
              <motion.div
                key="act-brand"
                initial={{ opacity: 0, scale: 0.9, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
                className="flex flex-col items-center"
              >
                <KafeLogo variant="full" theme="dark" size="xl" />
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.55, delay: 0.15 }}
                  className="mt-5 h-px w-40 bg-gradient-to-r from-transparent via-[#DFA566] to-transparent"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Legenda dinâmica do ritual */}
        <AnimatePresence mode="wait">
          <motion.div
            key={act}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="mt-2 flex items-center gap-2.5 text-center"
          >
            <span className="font-mono text-xs text-[#C98A4B]">
              {ACT_CAPTIONS[act].step}
            </span>
            <span className="h-1 w-1 rounded-full bg-[#C98A4B]/50" />
            <span className="text-sm font-medium tracking-wide text-[#F7F2E8]/90 sm:text-base">
              {ACT_CAPTIONS[act].label}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Rodapé da intro: trilha dos 3 estágios */}
      <div className="relative z-10 flex items-center gap-4 text-xs">
        {[
          { idx: 0, name: 'Pé de Café' },
          { idx: 1, name: 'Semente' },
          { idx: 2, name: 'Xícara' },
        ].map((stage) => {
          const active = act === stage.idx;
          const passed = act > stage.idx;
          return (
            <div key={stage.name} className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full transition-all duration-300 ${
                  active
                    ? 'scale-125 bg-[#DFA566] shadow-[0_0_10px_rgba(223,165,102,0.8)]'
                    : passed
                      ? 'bg-[#8CA46B]'
                      : 'bg-[#F7F2E8]/20'
                }`}
              />
              <span
                className={`transition-colors ${
                  active
                    ? 'font-semibold text-[#DFA566]'
                    : passed
                      ? 'text-[#F7F2E8]/75'
                      : 'text-[#F7F2E8]/40'
                }`}
              >
                {stage.name}
              </span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
