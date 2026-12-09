import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coffee, Sparkles, RotateCcw, Check, ShoppingBag } from 'lucide-react';
import { GRIND_OPTIONS } from '../config/storeConfig';
import { useCart } from '../context/CartContext';
import { useStoreData } from '../context/StoreDataContext';
import { formatBRL } from '../utils/pix';

type BrewMethod = 'coador' | 'moka' | 'prensa' | 'graos';
type FlavorProfile = 'doce' | 'intenso' | 'frutado';

export const SensoryQuiz: React.FC = () => {
  const { addToCart, openDrawer } = useCart();
  const { activeProducts } = useStoreData();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [method, setMethod] = useState<BrewMethod | null>(null);
  const [flavor, setFlavor] = useState<FlavorProfile | null>(null);

  const recommendedProduct = React.useMemo(() => {
    if (flavor === 'intenso') {
      return (
        activeProducts.find((p) => p.id === 'terreiro-do-sol') ?? activeProducts[0]
      );
    }
    if (flavor === 'frutado') {
      return (
        activeProducts.find((p) => p.id === 'cereja-descascado') ?? activeProducts[0]
      );
    }
    return (
      activeProducts.find((p) => p.id === 'reserva-heliodora') ?? activeProducts[0]
    );
  }, [activeProducts, flavor]);

  const recommendedGrind = React.useMemo(() => {
    if (method === 'graos') return GRIND_OPTIONS[0];
    if (method === 'moka') return GRIND_OPTIONS[2];
    if (method === 'prensa') return GRIND_OPTIONS[3];
    return GRIND_OPTIONS[1];
  }, [method]);

  const reasonCopy = React.useMemo(() => {
    const methodText =
      method === 'moka'
        ? 'extração sob pressão na Moka/Espresso'
        : method === 'prensa'
          ? 'infusão rica na Prensa Francesa'
          : method === 'graos'
            ? 'moagem na hora em casa'
            : 'passagem aromática no coador';

    if (flavor === 'intenso') {
      return `Selecionamos a torra média-escura do Terreiro do Sol com ${recommendedGrind.toLowerCase()}, perfeita para ${methodText} com corpo aveludado e notas de cacau e rapadura.`;
    }
    if (flavor === 'frutado') {
      return `O Micro-Lote Cereja Peneira entrega doçura limpa e acidez vibrante — na ${recommendedGrind.toLowerCase()}, realça cada nota de mel e pêssego maduro na ${methodText}.`;
    }
    return `Nosso Reserva Heliodora é o favorito para ${methodText}: doçura natural de caramelo e chocolate ao leite sem necessidade de açúcar.`;
  }, [flavor, method, recommendedGrind]);

  const handleReset = () => {
    setStep(1);
    setMethod(null);
    setFlavor(null);
  };

  return (
    <section
      id="quiz-sommelier"
      className="parchment-grain bg-[#F7F2E8] py-16 text-[#1E140E] sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-3xl border border-[#2B1C13]/12 bg-white/85 p-6 shadow-[0_20px_60px_rgba(20,13,9,0.06)] backdrop-blur-sm sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2B1C13]/10 pb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4E6137]/12 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#3D4F2B]">
                <Sparkles className="h-3.5 w-3.5" />
                Sommelier de Bolso · 15 segundos
              </span>
              <h2 className="mt-2.5 font-serif text-3xl font-semibold text-[#1E140E] sm:text-4xl">
                Não sabe qual escolher? Descubra seu Kafé ideal
              </h2>
            </div>

            {step > 1 && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E4229] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Refazer escolha</span>
              </button>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            {[
              { num: 1, label: '1. Seu preparo' },
              { num: 2, label: '2. Paladar' },
              { num: 3, label: '3. Recomendação' },
            ].map((item) => (
              <div
                key={item.num}
                className={`flex items-center gap-2 rounded-full px-3 py-1 transition ${
                  step === item.num
                    ? 'bg-[#1E140E] text-[#F7F2E8]'
                    : step > item.num
                      ? 'bg-[#4E6137]/15 text-[#3D4F2B]'
                      : 'bg-[#EDE4D3] text-[#1E140E]/55'
                }`}
              >
                {step > item.num && <Check className="h-3 w-3" />}
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="quiz-step-1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-6"
              >
                <p className="text-sm font-medium text-[#1E140E]/75">
                  Como você costuma preparar o seu café em casa?
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      id: 'coador' as BrewMethod,
                      title: 'Coador de Pano / Papel',
                      desc: 'Clássico Melitta, pano ou V60',
                    },
                    {
                      id: 'moka' as BrewMethod,
                      title: 'Cafeteira Italiana / Espresso',
                      desc: 'Café mais concentrado e cremoso',
                    },
                    {
                      id: 'prensa' as BrewMethod,
                      title: 'Prensa Francesa',
                      desc: 'Infusão encorpada e óleos naturais',
                    },
                    {
                      id: 'graos' as BrewMethod,
                      title: 'Tenho Moedor em Casa',
                      desc: 'Quero em grãos para moer na hora',
                    },
                  ].map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setMethod(option.id);
                        setStep(2);
                      }}
                      className="group rounded-2xl border border-[#2B1C13]/12 bg-[#F7F2E8]/60 p-4 text-left transition hover:border-[#C98A4B] hover:bg-[#F7F2E8] hover:shadow-md"
                    >
                      <Coffee className="h-5 w-5 text-[#9E4229] transition-transform group-hover:scale-110" />
                      <h3 className="mt-3 font-serif text-xl font-semibold text-[#1E140E]">
                        {option.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#1E140E]/68">{option.desc}</p>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="quiz-step-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-6"
              >
                <p className="text-sm font-medium text-[#1E140E]/75">
                  Qual sensação na xícara te dá mais prazer?
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {[
                    {
                      id: 'doce' as FlavorProfile,
                      title: 'Doce, Aveludado e Sem Amargor',
                      desc: 'Notas de chocolate ao leite, caramelo e avelã. Fácil de beber puro.',
                    },
                    {
                      id: 'intenso' as FlavorProfile,
                      title: 'Forte, Marcante e Encorpado',
                      desc: 'Aroma intenso de cacau e rapadura mineira que preenche a cozinha.',
                    },
                    {
                      id: 'frutado' as FlavorProfile,
                      title: 'Suave, Aromático e Frutado',
                      desc: 'Colheita seletiva cereja com notas de mel e acidez delicada.',
                    },
                  ].map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setFlavor(option.id);
                        setStep(3);
                      }}
                      className="rounded-2xl border border-[#2B1C13]/12 bg-[#F7F2E8]/60 p-5 text-left transition hover:border-[#4E6137] hover:bg-[#F7F2E8] hover:shadow-md"
                    >
                      <h3 className="font-serif text-xl font-semibold text-[#1E140E]">
                        {option.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#1E140E]/70">
                        {option.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 3 && recommendedProduct && (
              <motion.div
                key="quiz-step-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-6 grid items-center gap-6 rounded-2xl border border-[#C98A4B]/30 bg-[#F7F2E8] p-5 sm:grid-cols-12 sm:p-6"
              >
                <div className="sm:col-span-4">
                  <img
                    src={recommendedProduct.image}
                    alt={recommendedProduct.name}
                    className="aspect-square w-full rounded-2xl object-cover shadow-md"
                  />
                </div>
                <div className="sm:col-span-8">
                  <span className="inline-block rounded-full bg-[#3D4F2B] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                    Combinação Perfeita para Você
                  </span>
                  <h3 className="mt-3 font-serif text-3xl font-semibold text-[#1E140E]">
                    {recommendedProduct.name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#9E4229]">
                    Moagem recomendada: {recommendedGrind}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#1E140E]/80">
                    {reasonCopy}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(
                          recommendedProduct,
                          recommendedProduct.variants[0].weight,
                          recommendedGrind
                        );
                        openDrawer();
                      }}
                      className="inline-flex items-center gap-2 rounded-full bg-[#3D4F2B] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#4E6137]"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>
                        Adicionar {recommendedProduct.variants[0].weight} (
                        {formatBRL(recommendedProduct.variants[0].price)})
                      </span>
                    </button>
                    <a
                      href="#catalogo"
                      className="rounded-full border border-[#2B1C13]/20 px-5 py-3 text-sm font-semibold text-[#1E140E] transition hover:border-[#2B1C13]"
                    >
                      Ver todos os pacotes
                    </a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
