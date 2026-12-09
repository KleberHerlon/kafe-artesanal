import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Sparkles,
  Check,
  Info,
  X,
  Wind,
  CupSoda,
  Mountain,
  Sprout,
} from 'lucide-react';
import {
  GRIND_OPTIONS,
  type CoffeeProduct,
  type ProductWeight,
} from '../config/storeConfig';
import { useCart } from '../context/CartContext';
import { useStoreData } from '../context/StoreDataContext';
import { formatBRL } from '../utils/pix';

const SensoryBar: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="flex items-center justify-between gap-3 text-xs">
    <span className="w-16 font-medium text-[#1E140E]/70">{label}</span>
    <div className="flex flex-1 gap-1">
      {[1, 2, 3, 4, 5].map((dot) => (
        <span
          key={dot}
          className={`h-1.5 flex-1 rounded-full ${
            dot <= value ? 'bg-[#C98A4B]' : 'bg-[#2B1C13]/12'
          }`}
        />
      ))}
    </div>
  </div>
);

const SensoryDetailModal: React.FC<{
  product: CoffeeProduct | null;
  onClose: () => void;
}> = ({ product, onClose }) => {
  if (!product) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#140D09]/75 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          role="dialog"
          aria-label={`Ficha sensorial de ${product.name}`}
          className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#C98A4B]/30 bg-[#F7F2E8] p-6 text-[#1E140E] shadow-2xl sm:p-8"
        >
          <div className="flex items-start justify-between gap-4 border-b border-[#2B1C13]/10 pb-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#4E6137]">
                Ficha Técnica & Sensorial Completa
              </span>
              <h3 className="mt-1 font-serif text-3xl font-semibold text-[#1E140E]">
                {product.name}
              </h3>
              <p className="text-xs font-medium text-[#9E4229]">
                {product.roastLabel} · {product.origin}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar ficha sensorial"
              className="rounded-full border border-[#2B1C13]/15 p-2 text-[#1E140E]/70 hover:border-[#2B1C13]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9E4229]">
                <Wind className="h-4 w-4" />
                <span>Aroma</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#1E140E]/80">
                {product.aroma}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9E4229]">
                <CupSoda className="h-4 w-4" />
                <span>Sabor & Corpo</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#1E140E]/80">
                {product.flavor}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4E6137]">
                <Sprout className="h-4 w-4" />
                <span>Colheita & Secagem</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#1E140E]/80">
                {product.process}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4E6137]">
                <Mountain className="h-4 w-4" />
                <span>Terroir & Altitude</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#1E140E]/80">
                {product.altitude}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2 rounded-2xl border border-[#2B1C13]/10 bg-white p-4 text-xs text-[#1E140E]/80">
            <p>
              <strong>Finalização (Retrogosto):</strong> {product.aftertaste}
            </p>
            <p>
              <strong>Acidez:</strong> {product.acidityNote} · <strong>Corpo:</strong>{' '}
              {product.bodyNote}
            </p>
            <p>
              <strong>Preparos recomendados:</strong> {product.brewSuggestions}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {product.tastingNotes.map((n) => (
                <span
                  key={n}
                  className="rounded-full bg-[#140D09] px-3 py-1 text-[11px] font-semibold text-[#DFA566]"
                >
                  {n}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-[#3D4F2B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#4E6137]"
            >
              Fechar ficha
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const ProductCard: React.FC<{
  product: CoffeeProduct;
  onInspectSensory: (p: CoffeeProduct) => void;
}> = ({ product, onInspectSensory }) => {
  const { addToCart } = useCart();
  const [selectedWeight, setSelectedWeight] = useState<ProductWeight>(
    product.variants[0]?.weight ?? '250g'
  );
  const [selectedGrind, setSelectedGrind] = useState<string>(product.defaultGrind);
  const [justAdded, setJustAdded] = useState(false);

  const activeVariant =
    product.variants.find((v) => v.weight === selectedWeight) ?? product.variants[0];

  if (!activeVariant) return null;

  const handleAdd = () => {
    addToCart(product, activeVariant.weight, selectedGrind, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45 }}
      className={`flex flex-col overflow-hidden rounded-3xl border bg-white transition hover:shadow-xl ${
        product.isFeatured
          ? 'border-[#C98A4B] ring-2 ring-[#C98A4B]/25 shadow-[0_20px_50px_rgba(201,138,75,0.14)]'
          : 'border-[#2B1C13]/10 shadow-sm'
      }`}
    >
      {/* Imagem do produto */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#EDE4D3]">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition duration-500 hover:scale-105"
        />
        <span
          className={`absolute top-3.5 left-3.5 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold shadow-sm ${
            product.isFeatured
              ? 'bg-[#9E4229] text-white'
              : 'bg-[#140D09]/85 text-[#DFA566] backdrop-blur-sm'
          }`}
        >
          {product.isFeatured && <Sparkles className="h-3 w-3" />}
          {product.badge}
        </span>
      </div>

      {/* Conteúdo */}
      <div className="flex flex-1 flex-col p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4E6137]">
          {product.roastLabel}
        </p>
        <h3 className="mt-1 font-serif text-2xl font-semibold text-[#1E140E]">
          {product.name}
        </h3>
        <p className="text-xs font-medium text-[#1E140E]/60">{product.subtitle}</p>

        {/* Notas sensoriais */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {product.tastingNotes.map((note) => (
            <span
              key={note}
              className="rounded-full bg-[#F7F2E8] px-2.5 py-1 text-[11px] font-medium text-[#2B1C13]"
            >
              {note}
            </span>
          ))}
        </div>

        {/* Destaques de Aroma & Sabor */}
        <div className="mt-3.5 space-y-1.5 rounded-2xl border border-[#2B1C13]/8 bg-[#F7F2E8]/60 p-3 text-xs leading-snug text-[#1E140E]/82">
          <p>
            <strong className="text-[#9E4229]">Aroma:</strong> {product.aroma}
          </p>
          <p>
            <strong className="text-[#3D4F2B]">Sabor:</strong> {product.flavor}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onInspectSensory(product)}
          className="mt-2.5 inline-flex items-center gap-1 self-start text-[11px] font-semibold text-[#9E4229] hover:underline"
        >
          <Info className="h-3.5 w-3.5" />
          <span>Ver ficha sensorial completa</span>
        </button>

        {/* Barras de perfil sensorial */}
        <div className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-1.5 rounded-2xl bg-[#F7F2E8]/85 p-3">
          <SensoryBar label="Torra" value={product.sensory.roast} />
          <SensoryBar label="Doçura" value={product.sensory.sweetness} />
          <SensoryBar label="Corpo" value={product.sensory.body} />
          <SensoryBar label="Acidez" value={product.sensory.acidity} />
        </div>

        {/* Seletores de Peso & Moagem */}
        <div className="mt-4 space-y-3 border-t border-[#2B1C13]/10 pt-4">
          {product.variants.length > 1 && (
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#1E140E]/60">
                Tamanho / Opção
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {product.variants.map((variant) => {
                  const active = variant.weight === activeVariant.weight;
                  return (
                    <button
                      key={variant.weight}
                      type="button"
                      onClick={() => setSelectedWeight(variant.weight)}
                      className={`rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition ${
                        active
                          ? 'border-[#1E140E] bg-[#1E140E] text-[#F7F2E8]'
                          : 'border-[#2B1C13]/15 bg-[#F7F2E8]/60 text-[#1E140E] hover:border-[#C98A4B]'
                      }`}
                    >
                      {variant.weight} · {formatBRL(variant.price)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {product.allowsGrindChoice && (
            <div>
              <label
                htmlFor={`grind-${product.id}`}
                className="block text-[11px] font-semibold uppercase tracking-wider text-[#1E140E]/60"
              >
                Como quer o seu café?
              </label>
              <select
                id={`grind-${product.id}`}
                value={selectedGrind}
                onChange={(e) => setSelectedGrind(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#2B1C13]/18 bg-[#F7F2E8]/70 px-3 py-2 text-xs font-medium text-[#1E140E] focus:border-[#C98A4B] focus:outline-none"
              >
                {GRIND_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Preço e Botão Comprar */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div>
            {activeVariant.compareAtPrice && (
              <span className="block text-xs text-[#1E140E]/45 line-through">
                {formatBRL(activeVariant.compareAtPrice)}
              </span>
            )}
            <span className="font-serif text-2xl font-bold text-[#1E140E]">
              {formatBRL(activeVariant.price)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold text-white shadow-md transition active:scale-[0.98] ${
              justAdded
                ? 'bg-[#4E6137]'
                : product.isFeatured
                  ? 'bg-[#9E4229] hover:bg-[#82331E]'
                  : 'bg-[#1E140E] hover:bg-[#3D4F2B]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" />
                <span>Na sacola!</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                <span>Adicionar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
};

export const ProductCatalog: React.FC = () => {
  const { activeProducts } = useStoreData();
  const [filter, setFilter] = useState<'all' | 'cafe' | 'combo'>('all');
  const [inspectedProduct, setInspectedProduct] = useState<CoffeeProduct | null>(
    null
  );

  const filteredProducts = activeProducts.filter((p) =>
    filter === 'all' ? true : p.category === filter
  );

  return (
    <section
      id="catalogo"
      className="parchment-grain bg-[#F7F2E8] pb-20 pt-4 text-[#1E140E] sm:pb-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9E4229]">
              Vitrine de Micro-Lotes · Preços de Feira
            </span>
            <h2 className="mt-2 font-serif text-4xl font-semibold text-[#1E140E] sm:text-5xl">
              Nossos Cafés Artesanais
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#1E140E]/75 sm:text-base">
              Direto de Heliodora-MG, sem misturebas e moído na hora se preferir.
              Pague no Pix e escolha retirar na feira, no Residencial União ou
              receber por app.
            </p>
          </div>

          <div className="inline-flex self-start rounded-full border border-[#2B1C13]/12 bg-white/80 p-1">
            {[
              { id: 'all' as const, label: 'Todos' },
              { id: 'cafe' as const, label: 'Grãos & Moído' },
              { id: 'combo' as const, label: 'Combos & Coador' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  filter === tab.id
                    ? 'bg-[#1E140E] text-[#F7F2E8]'
                    : 'text-[#1E140E]/70 hover:text-[#1E140E]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onInspectSensory={setInspectedProduct}
            />
          ))}
        </div>
      </div>

      <SensoryDetailModal
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
      />
    </section>
  );
};
