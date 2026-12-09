import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, MapPin, ShieldCheck, Flame, QrCode, Sparkles, BookHeart, ExternalLink } from 'lucide-react';
import { getActiveFairs } from '../config/storeConfig';
import { getSortedUpcomingFairs } from '../utils/fairSchedule';

export const HeroSection: React.FC = () => {
  const nextFair = useMemo(() => {
    const sorted = getSortedUpcomingFairs(getActiveFairs());
    return sorted[0];
  }, []);

  return (
    <section
      id="topo"
      className="relative overflow-hidden bg-[#140D09] pt-28 pb-20 text-[#F7F2E8] sm:pt-32 sm:pb-24"
    >
      {/* Brilhos ambientais */}
      <div
        className="pointer-events-none absolute inset-0 editorial-grain opacity-70"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(201,138,75,0.18) 0%, rgba(78,97,55,0.08) 45%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10">
        {/* Coluna Editorial Esquerda */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="min-w-0 lg:col-span-7"
        >
          {/* Pill de Escassez Viva / Próxima Feira */}
          {nextFair && (
            <a
              href="#feiras"
              className="mb-6 inline-flex max-w-full items-start gap-2.5 rounded-2xl border border-[#8CA46B]/35 bg-[#1E140E]/90 px-3.5 py-2 text-xs text-[#F7F2E8]/90 transition hover:border-[#DFA566] sm:items-center sm:rounded-full sm:py-1.5"
            >
              <span className="relative mt-1 flex h-2.5 w-2.5 shrink-0 sm:mt-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#8CA46B] opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#8CA46B]" />
              </span>
              <span className="min-w-0 leading-snug">
                <strong className="font-semibold text-[#DFA566]">
                  {nextFair.relativeBadge}
                </strong>{' '}
                {nextFair.fair.name} · {nextFair.formattedDate} ({nextFair.fair.hoursLabel})
              </span>
            </a>
          )}

          <h1 className="font-serif text-4xl font-semibold leading-[1.06] tracking-tight text-[#F7F2E8] sm:text-5xl lg:text-[3.65rem]">
            Da serra de{' '}
            <span className="italic text-[#DFA566]">Heliodora</span> direto ao
            aroma da sua manhã.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#F7F2E8]/78 sm:text-lg">
            Café artesanal <strong>100% Arábica</strong>, seco ao sol no terreiro e
            torrado em pequenos lotes semanais. Escolha seu perfil, pague via{' '}
            <strong>Pix na hora</strong> e retire sem fila na nossa barraca da
            feira — ou receba em casa por <strong>Uber Flash / 99 Entrega</strong>.
          </p>

          {/* CTAs Principais */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#catalogo"
              className="inline-flex items-center gap-2 rounded-full bg-[#C98A4B] px-7 py-3.5 text-sm font-semibold text-[#140D09] shadow-[0_10px_30px_rgba(201,138,75,0.28)] transition hover:bg-[#DFA566] active:scale-[0.99]"
            >
              <Sparkles className="h-4 w-4" />
              <span>Escolher meu Kafé</span>
            </a>

            <a
              href="#feiras"
              className="inline-flex items-center gap-2 rounded-full border border-[#F7F2E8]/25 bg-[#1E140E]/60 px-6 py-3.5 text-sm font-semibold text-[#F7F2E8] transition hover:border-[#DFA566] hover:text-[#DFA566]"
            >
              <MapPin className="h-4 w-4 text-[#8CA46B]" />
              <span>Endereços das Feiras</span>
            </a>
          </div>

          {/* Barra de Micro-Provas Sensoriais */}
          <div className="mt-10 grid grid-cols-1 gap-3 border-t border-[#F7F2E8]/10 pt-6 sm:grid-cols-3">
            <div className="flex items-center gap-2.5 text-xs text-[#F7F2E8]/80">
              <Flame className="h-4 w-4 shrink-0 text-[#DFA566]" />
              <span>Torra artesanal semanal em micro-lotes</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#F7F2E8]/80">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#8CA46B]" />
              <span>100% Arábica puro · Sem mistura</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#F7F2E8]/80">
              <QrCode className="h-4 w-4 shrink-0 text-[#DFA566]" />
              <span>Pix imediato · Retirada ou App</span>
            </div>
          </div>

          {/* Convite Especial 100% Grátis para o Memórias visível na primeira dobra */}
          <div className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-[#8CA46B]/35 bg-[#1E140E]/90 px-4 py-3.5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3 sm:items-center">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#9E4229] font-serif text-sm font-bold text-[#F7F2E8] ring-1 ring-[#DFA566]/50 sm:mt-0">
                M
              </span>
              <div className="text-xs leading-snug text-[#F7F2E8]/85">
                <span className="inline-flex items-center gap-1 font-bold text-[#D6E3C3]">
                  <BookHeart className="h-3.5 w-3.5 text-[#8CA46B]" />
                  Convite Especial · 100% Grátis:
                </span>{' '}
                guarde histórias reais da sua família no nosso parceiro{' '}
                <strong className="text-[#DFA566]">Memórias</strong> — acesso
                totalmente gratuito!
              </div>
            </div>
            <a
              href="https://memorias.relatos.workers.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#DFA566]/45 bg-[#140D09] px-4 py-2 text-xs font-semibold text-[#DFA566] transition hover:bg-[#C98A4B] hover:text-[#140D09]"
            >
              <span>Aceitar convite</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </motion.div>

        {/* Coluna Visual Direita */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.1, ease: 'easeOut' }}
          className="relative min-w-0 lg:col-span-5"
        >
          <div className="relative overflow-hidden rounded-3xl border border-[#C98A4B]/25 bg-[#1E140E] shadow-2xl">
            <img
              src="/images/hero-coffee.jpg"
              alt="Xícara artesanal de café 100% Arábica com crema dourada e vapor aromático"
              className="aspect-[4/3] w-full object-cover object-center lg:aspect-[4/4.3]"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140D09] via-transparent to-transparent opacity-80"
              aria-hidden="true"
            />

            {/* Selo Flutuante Sensorial */}
            <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between rounded-2xl border border-[#C98A4B]/30 bg-[#140D09]/85 px-4 py-3 backdrop-blur-md">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C98A4B]">
                  Origem Certificada
                </p>
                <p className="font-serif text-lg font-semibold text-[#F7F2E8]">
                  Heliodora · Sul de Minas
                </p>
              </div>
              <span className="rounded-full bg-[#4E6137]/40 px-3 py-1 text-xs font-semibold text-[#D6E3C3] border border-[#8CA46B]/30">
                Torra Fresca
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Indicador de rolagem para o universo claro quente */}
      <div className="relative mt-14 flex justify-center">
        <a
          href="#quiz-sommelier"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[#C98A4B]/80 transition hover:text-[#DFA566]"
        >
          <span>Descubra seu perfil sensorial</span>
          <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
        </a>
      </div>

      {/* Transição orgânica do Espresso Escuro para Pergaminho Quente */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-[#F7F2E8]"
        style={{
          clipPath: 'ellipse(60% 100% at 50% 100%)',
        }}
        aria-hidden="true"
      />
    </section>
  );
};
