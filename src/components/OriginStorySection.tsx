import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Sprout, Flame, Store } from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';

const STEPS = [
  {
    num: '01',
    icon: Sprout,
    title: 'Colheita Manual na Peneira',
    image: '/images/harvest-peneira.jpg',
    imageAlt: 'Mãos colhendo frutos vermelhos de café maduros na peneira em Heliodora-MG',
    caption: 'Colheita seletiva em Heliodora · MG',
    text: 'Nas montanhas do Sul de Minas (~1.100m), os frutos cereja maduros são colhidos à mão na peneira para garantir apenas grãos saudáveis e doces.',
  },
  {
    num: '02',
    icon: Sun,
    title: 'Secagem Natural ao Sol no Terreiro',
    image: '/images/origin-heliodora.jpg',
    imageAlt: 'Terreiro tradicional com fileiras de café secando ao sol nas montanhas de Minas',
    caption: 'Terreiro tradicional ao pôr do sol',
    text: 'Espalhado em fileiras onduladas e rodado no rodo de madeira sob o sol mineiro antes de passar pela máquina que separa o grão da casca.',
  },
  {
    num: '03',
    icon: Flame,
    title: 'Torra Artesanal em Pequenos Lotes',
    image: '/images/roasting-drum.jpg',
    imageAlt: 'Grãos 100% Arábica recém-torrados girando no resfriador artesanal',
    caption: 'Torra fresca toda semana',
    text: 'Nada de café estocado há meses em gôndola. Torramos em pequenas bateladas para preservar os óleos essenciais, o aroma e o frescor na xícara.',
  },
  {
    num: '04',
    icon: Store,
    title: 'Barraca do Paulo Cesar & Moagem na Hora',
    image: '/images/feira-barraca.jpg',
    imageAlt: 'Barraca listrada azul e branca na Feira Noturna com pacotes artesanais e coadores',
    caption: 'Feira Noturna · São José dos Campos',
    text: `Direto com ${STORE_CONFIG.brand.owner} na Feira Noturna ou no Residencial União: café 100% puro, sem misturebas, moído na hora para o seu método.`,
  },
];

export const OriginStorySection: React.FC = () => {
  return (
    <section
      id="origem"
      className="relative overflow-hidden bg-[#19110C] py-20 text-[#F7F2E8] sm:py-24"
    >
      <div className="editorial-grain pointer-events-none absolute inset-0 opacity-60" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C98A4B]">
              Produção Artesanal Real · Heliodora-MG → SJC
            </span>
            <h2 className="mt-2 font-serif text-4xl font-semibold leading-tight text-[#F7F2E8] sm:text-5xl">
              Da colheita à mão na serra mineira até a nossa barraca na feira
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#F7F2E8]/75 lg:col-span-5">
            Cada etapa do <strong>Kafé</strong> é feita com cuidado de família:
            colheita manual na peneira, secagem lenta no terreiro ao sol, torra
            artesanal e entrega direta sem atravessadores por{' '}
            <strong>{STORE_CONFIG.brand.owner}</strong>.
          </p>
        </div>

        {/* Galeria Documental das 4 Etapas Artesanais */}
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#C98A4B]/22 bg-[#140D09]"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    className={`h-full w-full object-cover transition duration-500 hover:scale-105 ${
                      item.num === '04' ? 'object-[center_62%]' : 'object-center'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#140D09] via-transparent to-transparent opacity-85" />
                  <span className="absolute top-3 left-3 rounded-full bg-[#140D09]/85 px-2.5 py-1 font-mono text-[11px] font-bold text-[#DFA566] backdrop-blur-sm">
                    {item.num}
                  </span>
                  <span className="absolute right-3 bottom-2.5 left-3 text-[11px] font-medium text-[#D6E3C3]">
                    {item.caption}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 text-[#DFA566]">
                    <Icon className="h-4 w-4 shrink-0" />
                    <h3 className="font-serif text-xl font-semibold text-[#F7F2E8]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#F7F2E8]/72">
                    {item.text}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
