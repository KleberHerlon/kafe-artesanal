import React, { useEffect, useMemo, useState } from 'react';
import {
  MapPin,
  Clock,
  Navigation,
  CalendarCheck,
  Bike,
  ExternalLink,
  Home,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import { useCart } from '../context/CartContext';
import {
  formatCountdownParts,
  getSortedUpcomingFairs,
} from '../utils/fairSchedule';

export const FairsScheduleSection: React.FC = () => {
  const { selectFairAndOpen, selectFixedPickupAndOpen } = useCart();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const upcomingFairs = useMemo(
    () => getSortedUpcomingFairs(STORE_CONFIG.fairs, now),
    [now]
  );

  const nextFair = upcomingFairs[0];
  const countdown = nextFair ? formatCountdownParts(nextFair.msUntilStart) : null;

  return (
    <section
      id="feiras"
      className="parchment-grain bg-[#F7F2E8] py-20 text-[#1E140E] sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Cabeçalho + Card Ao Vivo da Próxima Feira */}
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#4E6137]">
              Agenda das Feiras & Retirada Fixa
            </span>
            <h2 className="mt-2 font-serif text-4xl font-semibold text-[#1E140E] sm:text-5xl">
              Onde encontrar nossa barraca ou retirar seu café
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#1E140E]/75 sm:text-base">
              Você pode retirar pessoalmente com{' '}
              <strong>{STORE_CONFIG.brand.owner}</strong> em nossas feiras de São
              José dos Campos, agendar retirada no endereço fixo no{' '}
              <strong>Residencial União</strong> ou pedir envio por{' '}
              <strong>Uber Flash / 99 Entrega</strong>.
            </p>
          </div>

          {nextFair && countdown && (
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-[#C98A4B]/35 bg-[#140D09] p-5 text-[#F7F2E8] shadow-xl">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#DFA566]">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#8CA46B]" />
                    Próxima barraca montada
                  </span>
                  <span className="rounded-full bg-[#4E6137]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#D6E3C3]">
                    {nextFair.relativeBadge}
                  </span>
                </div>

                <h3 className="mt-2 font-serif text-2xl font-semibold text-[#F7F2E8]">
                  {nextFair.fair.name}
                </h3>
                <p className="mt-0.5 text-xs text-[#F7F2E8]/75">
                  {nextFair.formattedDate} · {nextFair.fair.hoursLabel}
                </p>

                {!nextFair.isHappeningNow && (
                  <div className="mt-4 flex items-center gap-2 text-xs">
                    <div className="rounded-xl border border-[#C98A4B]/20 bg-[#1E140E] px-3 py-1.5 text-center">
                      <span className="block font-mono text-base font-bold text-[#DFA566]">
                        {countdown.days}d
                      </span>
                      <span className="text-[10px] text-[#F7F2E8]/60">dias</span>
                    </div>
                    <div className="rounded-xl border border-[#C98A4B]/20 bg-[#1E140E] px-3 py-1.5 text-center">
                      <span className="block font-mono text-base font-bold text-[#DFA566]">
                        {countdown.hours.toString().padStart(2, '0')}h
                      </span>
                      <span className="text-[10px] text-[#F7F2E8]/60">horas</span>
                    </div>
                    <div className="rounded-xl border border-[#C98A4B]/20 bg-[#1E140E] px-3 py-1.5 text-center">
                      <span className="block font-mono text-base font-bold text-[#DFA566]">
                        {countdown.minutes.toString().padStart(2, '0')}m
                      </span>
                      <span className="text-[10px] text-[#F7F2E8]/60">min</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => selectFairAndOpen(nextFair.fair.id)}
                      className="ml-auto rounded-full bg-[#C98A4B] px-4 py-2 text-xs font-semibold text-[#140D09] transition hover:bg-[#DFA566]"
                    >
                      Reservar agora
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Grid das 3 Feiras Reais */}
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {upcomingFairs.map(({ fair, formattedDate, relativeBadge, isHappeningNow }, idx) => (
            <article
              key={fair.id}
              className={`flex flex-col justify-between rounded-3xl border bg-white p-6 transition hover:shadow-lg ${
                idx === 0
                  ? 'border-[#4E6137]/45 ring-1 ring-[#4E6137]/20'
                  : 'border-[#2B1C13]/12'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F2E8] px-3 py-1 text-xs font-semibold text-[#2B1C13]">
                    <Clock className="h-3.5 w-3.5 text-[#9E4229]" />
                    {fair.weekdayLabel}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                      isHappeningNow || idx === 0
                        ? 'bg-[#3D4F2B] text-white'
                        : 'bg-[#EDE4D3] text-[#1E140E]/75'
                    }`}
                  >
                    {relativeBadge} ({formattedDate})
                  </span>
                </div>

                <h3 className="mt-4 font-serif text-2xl font-semibold text-[#1E140E]">
                  {fair.name}
                </h3>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4E6137]">
                  {fair.neighborhood} · {fair.hoursLabel}
                </p>

                <div className="mt-3 flex items-start gap-2 text-sm text-[#1E140E]/85">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9E4229]" />
                  <div>
                    <p className="text-xs font-semibold leading-relaxed">
                      {fair.address}
                    </p>
                    <p className="mt-1 text-xs text-[#1E140E]/65">
                      {fair.reference}
                    </p>
                  </div>
                </div>

                <p className="mt-3 rounded-xl bg-[#F7F2E8] px-3.5 py-2.5 text-xs text-[#2B1C13]/85">
                  ☕ {fair.highlightNote}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#2B1C13]/10 pt-4">
                <a
                  href={fair.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[#2B1C13]/15 px-3 py-1.5 text-xs font-semibold text-[#1E140E] transition hover:border-[#2B1C13]"
                >
                  <Navigation className="h-3 w-3 text-[#4E6137]" />
                  <span>Maps</span>
                  <ExternalLink className="h-3 w-3 opacity-50" />
                </a>

                <a
                  href={fair.wazeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[#2B1C13]/15 px-3 py-1.5 text-xs font-semibold text-[#1E140E] transition hover:border-[#2B1C13]"
                >
                  <span>Waze</span>
                  <ExternalLink className="h-3 w-3 opacity-50" />
                </a>

                <button
                  type="button"
                  onClick={() => selectFairAndOpen(fair.id)}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[#3D4F2B] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#4E6137]"
                >
                  <CalendarCheck className="h-3.5 w-3.5" />
                  <span>Retirar aqui</span>
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Cartão de Destaque: Endereço Fixo para Retirada (Residencial União) */}
        <div className="mt-8 rounded-3xl border border-[#4E6137]/35 bg-white p-6 shadow-sm sm:p-8">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4E6137]/15 px-3 py-1 text-xs font-semibold text-[#3D4F2B]">
                <Home className="h-3.5 w-3.5" />
                Endereço Fixo para Retirada Combinada
              </span>
              <h3 className="mt-2.5 font-serif text-2xl font-semibold text-[#1E140E] sm:text-3xl">
                {STORE_CONFIG.fixedPickup.title}
              </h3>
              <p className="mt-2 text-sm font-medium text-[#1E140E]">
                📍 {STORE_CONFIG.fixedPickup.address}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#1E140E]/72">
                {STORE_CONFIG.fixedPickup.note} Também é o ponto de partida para
                despachos rápidos via Uber Flash e 99 Entrega.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 lg:col-span-5 lg:justify-end">
              <a
                href={STORE_CONFIG.fixedPickup.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#2B1C13]/20 px-4 py-2.5 text-xs font-semibold text-[#1E140E] hover:border-[#2B1C13]"
              >
                <Navigation className="h-3.5 w-3.5 text-[#4E6137]" />
                <span>Google Maps</span>
              </a>
              <a
                href={STORE_CONFIG.fixedPickup.wazeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#2B1C13]/20 px-4 py-2.5 text-xs font-semibold text-[#1E140E] hover:border-[#2B1C13]"
              >
                <span>Waze</span>
              </a>
              <button
                type="button"
                onClick={selectFixedPickupAndOpen}
                className="inline-flex items-center gap-2 rounded-full bg-[#1E140E] px-5 py-2.5 text-xs font-semibold text-[#F7F2E8] shadow-md transition hover:bg-[#3D4F2B]"
              >
                <CalendarCheck className="h-3.5 w-3.5 text-[#DFA566]" />
                <span>Agendar retirada no Residencial União</span>
              </button>
            </div>
          </div>
        </div>

        {/* Banner explicativo Delivery por App (Uber Flash / 99 Entrega) */}
        <div className="mt-6 rounded-3xl border border-[#C98A4B]/30 bg-white p-6 shadow-sm sm:p-8">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C98A4B]/15 px-3 py-1 text-xs font-semibold text-[#9E4229]">
                <Bike className="h-3.5 w-3.5" />
                Delivery Sob Demanda · Uber Flash / 99 Entrega
              </span>
              <h3 className="mt-2 font-serif text-2xl font-semibold text-[#1E140E] sm:text-3xl">
                Prefere receber em casa ou no trabalho?
              </h3>
            </div>
            <div className="grid gap-4 text-xs text-[#1E140E]/80 sm:grid-cols-3 lg:col-span-7">
              <div className="rounded-2xl bg-[#F7F2E8] p-4">
                <strong className="block font-semibold text-[#1E140E]">
                  1. Pague o café no Pix
                </strong>
                <span className="mt-1 block">
                  Preço justo direto da barraca para {STORE_CONFIG.brand.owner}.
                </span>
              </div>
              <div className="rounded-2xl bg-[#F7F2E8] p-4">
                <strong className="block font-semibold text-[#1E140E]">
                  2. Escolha o horário
                </strong>
                <span className="mt-1 block">
                  Manhã, tarde (Residencial União) ou saída noturna direto da feira.
                </span>
              </div>
              <div className="rounded-2xl bg-[#F7F2E8] p-4">
                <strong className="block font-semibold text-[#1E140E]">
                  3. Envio pelo app
                </strong>
                <span className="mt-1 block">
                  Você chama o Uber Flash / 99 ou combinamos juntos pelo WhatsApp.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
