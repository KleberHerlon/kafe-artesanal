import React, { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  RotateCcw,
  Check,
  X,
} from 'lucide-react';
import {
  GRIND_OPTIONS,
  type CoffeeProduct,
  type ProductVariant,
} from '../../config/storeConfig';
import { useStoreData } from '../../context/StoreDataContext';
import { uploadProductImage } from '../../lib/supabase';
import { formatBRL } from '../../utils/pix';

function createEmptyProduct(): CoffeeProduct {
  return {
    id: `cafe-${Date.now()}`,
    name: '',
    subtitle: '100% Arábica · Colheita Manual',
    category: 'cafe',
    roastLabel: 'Torra Média Artesanal',
    origin: 'Heliodora - MG · Sul de Minas',
    badge: 'Novo Lote',
    tastingNotes: ['Chocolate', 'Caramelo', 'Avelã'],
    aroma: 'Aroma doce de chocolate ao leite e caramelo fresco.',
    flavor: 'Sabor equilibrado, suave e naturalmente adocicado.',
    aftertaste: 'Finalização limpa e prolongada.',
    acidityNote: 'Suave e equilibrada',
    bodyNote: 'Médio-alto, cremoso',
    process: 'Colheita manual seletiva & secagem natural em terreiro',
    altitude: '1.100m · Heliodora - MG',
    description:
      'Café 100% Arábica colhido à mão em Heliodora-MG, seco ao sol e torrado em pequenos lotes.',
    brewSuggestions: 'Coador de pano, Melitta, V60 e Espresso.',
    image: '/images/product-graos.jpg',
    isFeatured: false,
    allowsGrindChoice: true,
    defaultGrind: GRIND_OPTIONS[1],
    active: true,
    sensory: {
      roast: 3,
      sweetness: 5,
      body: 4,
      acidity: 3,
    },
    variants: [
      { weight: '250g', price: 28 },
      { weight: '500g', price: 50, compareAtPrice: 56 },
    ],
  };
}

export const AdminProductsTab: React.FC = () => {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductActive,
    resetProductsToDefault,
    storageError,
    clearStorageError,
  } = useStoreData();

  const [editingProduct, setEditingProduct] = useState<CoffeeProduct | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [notesInput, setNotesInput] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const openNewForm = () => {
    const empty = createEmptyProduct();
    setEditingProduct(empty);
    setNotesInput(empty.tastingNotes.join(', '));
    setIsNew(true);
  };

  const openEditForm = (prod: CoffeeProduct) => {
    setEditingProduct({
      ...prod,
      variants: prod.variants.map((v) => ({ ...v })),
      sensory: { ...prod.sensory },
    });
    setNotesInput(prod.tastingNotes.join(', '));
    setIsNew(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;
    setUploadingImg(true);
    try {
      const imageUrl = await uploadProductImage(file);
      setEditingProduct({ ...editingProduct, image: imageUrl });
    } catch {
      alert('Não foi possível processar esta imagem. Tente outro arquivo JPG/PNG.');
    } finally {
      setUploadingImg(false);
    }
  };

  const updateVariantField = (
    idx: number,
    field: keyof ProductVariant,
    value: string
  ) => {
    if (!editingProduct) return;
    const next = [...editingProduct.variants];
    const current = { ...next[idx] };
    if (field === 'weight') {
      current.weight = value;
    } else if (field === 'price') {
      current.price = Math.max(0, Number(value) || 0);
    } else if (field === 'compareAtPrice') {
      const n = Number(value);
      current.compareAtPrice = n > 0 ? n : undefined;
    }
    next[idx] = current;
    setEditingProduct({ ...editingProduct, variants: next });
  };

  const addVariantRow = () => {
    if (!editingProduct) return;
    setEditingProduct({
      ...editingProduct,
      variants: [...editingProduct.variants, { weight: '1kg', price: 95 }],
    });
  };

  const removeVariantRow = (idx: number) => {
    if (!editingProduct || editingProduct.variants.length <= 1) return;
    setEditingProduct({
      ...editingProduct,
      variants: editingProduct.variants.filter((_, i) => i !== idx),
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editingProduct.name.trim()) {
      alert('Informe o nome do café.');
      return;
    }

    const cleanedNotes = notesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: CoffeeProduct = {
      ...editingProduct,
      name: editingProduct.name.trim(),
      tastingNotes:
        cleanedNotes.length > 0 ? cleanedNotes : ['Chocolate', 'Caramelo'],
    };

    if (isNew) {
      addProduct(payload);
    } else {
      updateProduct(payload);
    }

    setSavedNotice(`"${payload.name}" salvo e publicado na vitrine!`);
    window.setTimeout(() => setSavedNotice(null), 3000);
    setEditingProduct(null);
  };

  return (
    <div className="space-y-6">
      {storageError && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs text-rose-200">
          <span>{storageError}</span>
          <button type="button" onClick={clearStorageError}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#8CA46B]/40 bg-[#4E6137]/30 px-4 py-3 text-xs font-semibold text-[#D6E3C3]">
          <Check className="h-4 w-4" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Topo */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-2xl font-semibold text-[#F7F2E8]">
            Gerenciar Cafés, Preços & Fotos ({products.length})
          </h3>
          <p className="text-xs text-[#F7F2E8]/65">
            Adicione novos lotes, suba fotos da barraca ou lavoura e edite notas
            sensoriais (aroma, sabor, finalização).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  'Restaurar os 4 produtos originais de fábrica (mantendo seu histórico de vendas)?'
                )
              ) {
                resetProductsToDefault();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F7F2E8]/20 px-4 py-2 text-xs font-semibold text-[#F7F2E8]/80 hover:border-[#DFA566]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restaurar padrão</span>
          </button>

          <button
            type="button"
            onClick={openNewForm}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#C98A4B] px-5 py-2 text-xs font-bold text-[#140D09] shadow-md transition hover:bg-[#DFA566]"
          >
            <Plus className="h-4 w-4" />
            <span>Novo Produto</span>
          </button>
        </div>
      </div>

      {/* Formulário de Criação/Edição */}
      {editingProduct && (
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-3xl border border-[#C98A4B]/35 bg-[#1E140E] p-6"
        >
          <div className="flex items-center justify-between border-b border-[#F7F2E8]/10 pb-3">
            <h4 className="font-serif text-2xl font-semibold text-[#DFA566]">
              {isNew ? 'Cadastrar Novo Produto' : `Editando: ${editingProduct.name}`}
            </h4>
            <button
              type="button"
              onClick={() => setEditingProduct(null)}
              className="rounded-full p-1.5 text-[#F7F2E8]/60 hover:text-[#F7F2E8]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Imagem & Upload */}
            <div className="space-y-3 lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-[#F7F2E8]/15 bg-[#140D09]">
                <img
                  src={editingProduct.image}
                  alt="Prévia do produto"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C98A4B]/50 bg-[#140D09] px-4 py-3 text-xs font-semibold text-[#DFA566] transition hover:bg-[#C98A4B]/10">
                <Upload className="h-4 w-4" />
                <span>
                  {uploadingImg ? 'Processando foto...' : 'Enviar foto do computador/celular'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>

              <div>
                <label className="block text-[11px] text-[#F7F2E8]/65">
                  Ou cole URL/caminho da imagem
                </label>
                <input
                  type="text"
                  value={editingProduct.image}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, image: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5 text-[10px]">
                {[
                  { label: 'Grãos', path: '/images/product-graos.jpg' },
                  { label: 'Moído', path: '/images/product-moido.jpg' },
                  { label: 'Combo', path: '/images/product-combo.jpg' },
                  { label: 'Colheita', path: '/images/harvest-peneira.jpg' },
                  { label: 'Torra', path: '/images/roasting-drum.jpg' },
                  { label: 'Barraca', path: '/images/feira-barraca.jpg' },
                ].map((preset) => (
                  <button
                    key={preset.path}
                    type="button"
                    onClick={() =>
                      setEditingProduct({ ...editingProduct, image: preset.path })
                    }
                    className="rounded-full border border-[#F7F2E8]/15 px-2.5 py-1 text-[#F7F2E8]/75 hover:border-[#DFA566]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dados principais e sensoriais */}
            <div className="space-y-4 lg:col-span-8">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[#F7F2E8]/75">
                    Nome do Café / Kit *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                    placeholder="Ex: Café Especial Serra Alta"
                    className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#F7F2E8]/75">
                    Subtítulo
                  </label>
                  <input
                    type="text"
                    value={editingProduct.subtitle}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        subtitle: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#F7F2E8]/75">
                    Categoria
                  </label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value as 'cafe' | 'combo',
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
                  >
                    <option value="cafe">Grãos & Moído</option>
                    <option value="combo">Combos / Acessórios da Feira</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#F7F2E8]/75">
                    Selo de Destaque (Badge)
                  </label>
                  <input
                    type="text"
                    value={editingProduct.badge}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, badge: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#F7F2E8]/75">
                    Tipo de Torra
                  </label>
                  <input
                    type="text"
                    value={editingProduct.roastLabel}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        roastLabel: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#F7F2E8]/75">
                    Notas de Degustação (separadas por vírgula)
                  </label>
                  <input
                    type="text"
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                    placeholder="Chocolate ao leite, Caramelo, Avelã"
                    className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
                  />
                </div>
              </div>

              {/* Ficha sensorial completa */}
              <div className="grid gap-3 rounded-2xl border border-[#8CA46B]/25 bg-[#140D09] p-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[#DFA566]">
                    Aroma
                  </label>
                  <input
                    type="text"
                    value={editingProduct.aroma}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, aroma: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#1E140E] px-3 py-1.5 text-xs text-[#F7F2E8]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#DFA566]">
                    Sabor na Xícara
                  </label>
                  <input
                    type="text"
                    value={editingProduct.flavor}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, flavor: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#1E140E] px-3 py-1.5 text-xs text-[#F7F2E8]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#8CA46B]">
                    Finalização / Retrogosto
                  </label>
                  <input
                    type="text"
                    value={editingProduct.aftertaste}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        aftertaste: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#1E140E] px-3 py-1.5 text-xs text-[#F7F2E8]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#8CA46B]">
                    Processo / Colheita
                  </label>
                  <input
                    type="text"
                    value={editingProduct.process}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        process: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#1E140E] px-3 py-1.5 text-xs text-[#F7F2E8]"
                  />
                </div>
              </div>

              {/* Descrição e preparo */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[#F7F2E8]/75">
                    Descrição Comercial
                  </label>
                  <textarea
                    rows={2}
                    value={editingProduct.description}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        description: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#F7F2E8]/75">
                    Sugestões de Preparo
                  </label>
                  <textarea
                    rows={2}
                    value={editingProduct.brewSuggestions}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        brewSuggestions: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2 text-xs text-[#F7F2E8]"
                  />
                </div>
              </div>

              {/* Escalas 1-5 */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(
                  [
                    { key: 'roast', label: 'Torra (1-5)' },
                    { key: 'sweetness', label: 'Doçura (1-5)' },
                    { key: 'body', label: 'Corpo (1-5)' },
                    { key: 'acidity', label: 'Acidez (1-5)' },
                  ] as const
                ).map((s) => (
                  <div key={s.key}>
                    <label className="block text-[11px] text-[#F7F2E8]/65">
                      {s.label}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={editingProduct.sensory[s.key]}
                      onChange={(e) => {
                        const val = Math.min(5, Math.max(1, Number(e.target.value) || 3)) as
                          | 1
                          | 2
                          | 3
                          | 4
                          | 5;
                        setEditingProduct({
                          ...editingProduct,
                          sensory: { ...editingProduct.sensory, [s.key]: val },
                        });
                      }}
                      className="mt-1 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-1.5 text-xs text-[#F7F2E8]"
                    />
                  </div>
                ))}
              </div>

              {/* Variações de Peso e Preço */}
              <div className="space-y-2 rounded-2xl border border-[#F7F2E8]/10 bg-[#140D09] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#DFA566]">
                    Pesos e Preços
                  </span>
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="text-xs font-semibold text-[#8CA46B] hover:underline"
                  >
                    + Adicionar variação
                  </button>
                </div>
                {editingProduct.variants.map((v, idx) => (
                  <div key={idx} className="grid grid-cols-12 items-center gap-2">
                    <input
                      type="text"
                      value={v.weight}
                      onChange={(e) => updateVariantField(idx, 'weight', e.target.value)}
                      placeholder="Peso (ex: 250g)"
                      className="col-span-4 rounded-lg border border-[#F7F2E8]/15 bg-[#1E140E] px-2.5 py-1.5 text-xs text-[#F7F2E8]"
                    />
                    <input
                      type="number"
                      step="0.10"
                      value={v.price}
                      onChange={(e) => updateVariantField(idx, 'price', e.target.value)}
                      placeholder="Preço R$"
                      className="col-span-3 rounded-lg border border-[#F7F2E8]/15 bg-[#1E140E] px-2.5 py-1.5 text-xs text-[#F7F2E8]"
                    />
                    <input
                      type="number"
                      step="0.10"
                      value={v.compareAtPrice ?? ''}
                      onChange={(e) =>
                        updateVariantField(idx, 'compareAtPrice', e.target.value)
                      }
                      placeholder="De R$ (opcional)"
                      className="col-span-4 rounded-lg border border-[#F7F2E8]/15 bg-[#1E140E] px-2.5 py-1.5 text-xs text-[#F7F2E8]"
                    />
                    <button
                      type="button"
                      onClick={() => removeVariantRow(idx)}
                      disabled={editingProduct.variants.length <= 1}
                      className="col-span-1 flex justify-center text-[#F7F2E8]/40 hover:text-rose-400 disabled:opacity-20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#F7F2E8]/80">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.isFeatured)}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        isFeatured: e.target.checked,
                      })
                    }
                    className="accent-[#C98A4B]"
                  />
                  <span>Destacar card com borda dourada na vitrine</span>
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="rounded-full border border-[#F7F2E8]/20 px-5 py-2 text-xs font-semibold text-[#F7F2E8]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="rounded-full bg-[#4E6137] px-6 py-2 text-xs font-bold text-white shadow-md hover:bg-[#5D7342]"
                  >
                    Salvar e Publicar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Lista de Produtos */}
      <div className="grid gap-4 md:grid-cols-2">
        {products.map((prod) => {
          const isPaused = prod.active === false;
          return (
            <div
              key={prod.id}
              className={`flex gap-4 rounded-2xl border p-4 transition ${
                isPaused
                  ? 'border-[#F7F2E8]/10 bg-[#140D09] opacity-60'
                  : 'border-[#F7F2E8]/15 bg-[#1E140E]'
              }`}
            >
              <img
                src={prod.image}
                alt={prod.name}
                className="h-24 w-24 shrink-0 rounded-xl object-cover"
              />
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-serif text-xl font-semibold text-[#F7F2E8]">
                        {prod.name}
                      </h4>
                      <p className="text-[11px] text-[#DFA566]">
                        {prod.roastLabel} · {prod.badge}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        isPaused
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-[#4E6137]/40 text-[#D6E3C3]'
                      }`}
                    >
                      {isPaused ? 'Pausado' : 'Ativo'}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-[11px] text-[#F7F2E8]/65">
                    <strong>Aroma:</strong> {prod.aroma}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-2 text-xs font-semibold text-[#F7F2E8]">
                    {prod.variants.map((v) => (
                      <span
                        key={v.weight}
                        className="rounded-lg bg-[#140D09] px-2 py-0.5 text-[11px]"
                      >
                        {v.weight}: {formatBRL(v.price)}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 border-t border-[#F7F2E8]/10 pt-2.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => openEditForm(prod)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#C98A4B]/20 px-3 py-1 font-semibold text-[#DFA566] hover:bg-[#C98A4B]/35"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Editar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleProductActive(prod.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#F7F2E8]/15 px-3 py-1 font-semibold text-[#F7F2E8]/80 hover:border-[#DFA566]"
                  >
                    {isPaused ? (
                      <>
                        <Eye className="h-3 w-3" />
                        <span>Ativar</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3" />
                        <span>Pausar</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        window.confirm(`Remover "${prod.name}" do catálogo?`)
                      ) {
                        deleteProduct(prod.id);
                      }
                    }}
                    className="ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-rose-400/80 hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Excluir</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
