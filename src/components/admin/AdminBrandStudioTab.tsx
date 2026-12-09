import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Brain,
  Palette,
  Type,
  Sparkles,
  Tag,
  Sticker,
} from 'lucide-react';
import { STORE_CONFIG } from '../../config/storeConfig';
import { useStoreData } from '../../context/StoreDataContext';
import {
  buildProductLabelSvg,
  buildRoundStickerSvg,
  downloadCanvasAsPng,
  downloadSvgString,
  renderHorizontalBannerToCanvas,
  renderProductLabelToCanvas,
  renderRoundStickerToCanvas,
} from '../../utils/brandAssetsGenerator';
import { KafeLogo } from '../KafeLogo';

const NEURO_PILLARS = [
  {
    icon: Brain,
    title: 'Fluência Visual & Traço Contínuo',
    desc: 'Evolução do antigo contorno oval para um traço único contínuo que une grão 100% Arábica, folha verde-oliva e vapor.',
  },
  {
    icon: Palette,
    title: 'Psicologia Cromática Sensorial',
    desc: 'Espresso (#140D09) comunica nobreza; Cobre (#C98A4B) desperta apetite; Verde-oliva (#4E6137) remete à lavoura de Heliodora.',
  },
  {
    icon: Type,
    title: 'Tipografia Editorial de Origem',
    desc: 'Cormorant Garamond em "Kafé" eleva o valor percebido para micro-lotes especiais sem perder a autenticidade da feira.',
  },
  {
    icon: Sparkles,
    title: 'Assinatura do Produtor',
    desc: 'Todos os rótulos, adesivos e banners trazem visivelmente Paulo Cesar de Oliveira, Pix/WhatsApp (12) 98138-7012 e @kafeartesanal.',
  },
];

export const AdminBrandStudioTab: React.FC = () => {
  const { products } = useStoreData();
  const [selectedProductId, setSelectedProductId] = useState(
    products[0]?.id ?? 'reserva-heliodora'
  );
  const [labelWeight, setLabelWeight] = useState<'250g' | '500g'>('250g');
  const [labelFormat, setLabelFormat] = useState<
    'Torrado e Moído' | 'Torrado em Grãos'
  >('Torrado e Moído');
  const [labelTheme, setLabelTheme] = useState<'light' | 'dark'>('light');
  const [stickerTheme, setStickerTheme] = useState<'dark' | 'light'>('dark');

  const labelCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stickerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bannerDarkRef = useRef<HTMLCanvasElement | null>(null);
  const bannerLightRef = useRef<HTMLCanvasElement | null>(null);

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) ?? products[0];

  useEffect(() => {
    if (labelCanvasRef.current && selectedProduct) {
      renderProductLabelToCanvas(labelCanvasRef.current, {
        product: selectedProduct,
        weight: labelWeight,
        formatLabel: labelFormat,
        theme: labelTheme,
      });
    }
  }, [selectedProduct, labelWeight, labelFormat, labelTheme]);

  useEffect(() => {
    if (stickerCanvasRef.current) {
      renderRoundStickerToCanvas(stickerCanvasRef.current, stickerTheme);
    }
  }, [stickerTheme]);

  useEffect(() => {
    if (bannerDarkRef.current) {
      renderHorizontalBannerToCanvas(bannerDarkRef.current, 'dark');
    }
    if (bannerLightRef.current) {
      renderHorizontalBannerToCanvas(bannerLightRef.current, 'light');
    }
  }, []);

  return (
    <div className="space-y-8">
      {/* Banner explicativo privado */}
      <div className="rounded-2xl border border-[#8CA46B]/35 bg-[#4E6137]/20 px-4 py-3 text-xs text-[#D6E3C3]">
        <strong>Aba exclusiva do Admin:</strong> todo o estudo de rebranding e os
        arquivos para impressão (rótulos de pacotes, adesivos e logos com os dados
        de <strong>{STORE_CONFIG.brand.owner}</strong>) ficam ocultos da vitrine
        pública dos clientes.
      </div>

      {/* Estúdio de Rótulos para Embalagem */}
      <div className="rounded-3xl border border-[#C98A4B]/30 bg-[#1E140E] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F7F2E8]/10 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#DFA566]">
              <Tag className="h-3.5 w-3.5" />
              Gerador de Rótulo Oficial (1200×1600px)
            </span>
            <h3 className="mt-1 font-serif text-2xl font-semibold text-[#F7F2E8]">
              Rótulo de Pacote — Paulo Cesar de Oliveira
            </h3>
          </div>
        </div>

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-12">
          {/* Controles */}
          <div className="space-y-4 lg:col-span-5">
            <div>
              <label className="block text-xs font-semibold text-[#F7F2E8]/75">
                Escolha o café do catálogo
              </label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3 py-2.5 text-xs font-semibold text-[#F7F2E8]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.roastLabel})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#F7F2E8]/75">
                  Peso líquido
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(['250g', '500g'] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setLabelWeight(w)}
                      className={`rounded-xl border py-2 text-xs font-bold ${
                        labelWeight === w
                          ? 'border-[#C98A4B] bg-[#C98A4B] text-[#140D09]'
                          : 'border-[#F7F2E8]/15 bg-[#140D09] text-[#F7F2E8]'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#F7F2E8]/75">
                  Fundo do rótulo
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {[
                    { id: 'light' as const, label: 'Kraft / Claro' },
                    { id: 'dark' as const, label: 'Espresso' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setLabelTheme(t.id)}
                      className={`rounded-xl border py-2 text-xs font-bold ${
                        labelTheme === t.id
                          ? 'border-[#8CA46B] bg-[#4E6137] text-white'
                          : 'border-[#F7F2E8]/15 bg-[#140D09] text-[#F7F2E8]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#F7F2E8]/75">
                Apresentação no rótulo
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {(['Torrado e Moído', 'Torrado em Grãos'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setLabelFormat(fmt)}
                    className={`rounded-xl border py-2 text-xs font-semibold ${
                      labelFormat === fmt
                        ? 'border-[#C98A4B] bg-[#C98A4B] text-[#140D09]'
                        : 'border-[#F7F2E8]/15 bg-[#140D09] text-[#F7F2E8]'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#F7F2E8]/10 bg-[#140D09] p-4 text-xs text-[#F7F2E8]/75 space-y-1">
              <p className="font-semibold text-[#DFA566]">
                Dados verificados no rótulo:
              </p>
              <p>• Proprietário: {STORE_CONFIG.brand.owner}</p>
              <p>• WhatsApp & Pix: {STORE_CONFIG.contact.whatsappDisplay}</p>
              <p>• Instagram: {STORE_CONFIG.brand.instagram}</p>
              <p>• Feiras SJC: Centro da Juventude (Ter) &amp; Jd. Satélite (Dom)</p>
              <p>• Notas, Aroma e Sabor sincronizados com o catálogo</p>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  if (labelCanvasRef.current && selectedProduct) {
                    downloadCanvasAsPng(
                      labelCanvasRef.current,
                      `rotulo-kafe-${selectedProduct.id}-${labelWeight}-${labelTheme}.png`
                    );
                  }
                }}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#C98A4B] px-5 py-3 text-xs font-bold text-[#140D09] transition hover:bg-[#DFA566]"
              >
                <Download className="h-4 w-4" />
                <span>Baixar Rótulo PNG</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (selectedProduct) {
                    const svg = buildProductLabelSvg({
                      product: selectedProduct,
                      weight: labelWeight,
                      formatLabel: labelFormat,
                      theme: labelTheme,
                    });
                    downloadSvgString(
                      svg,
                      `rotulo-kafe-${selectedProduct.id}-${labelWeight}-${labelTheme}.svg`
                    );
                  }
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C98A4B]/40 px-4 py-3 text-xs font-semibold text-[#DFA566] transition hover:bg-[#C98A4B]/15"
              >
                <Download className="h-4 w-4" />
                <span>SVG Vetorial</span>
              </button>
            </div>
          </div>

          {/* Preview ao vivo */}
          <div className="flex justify-center rounded-2xl bg-[#140D09] p-4 lg:col-span-7">
            <canvas
              ref={labelCanvasRef}
              className="max-h-[480px] w-auto rounded-xl shadow-2xl"
            />
          </div>
        </div>
      </div>

      {/* Adesivos Redondos & Banners Horizontais */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Adesivo Redondo */}
        <div className="rounded-3xl border border-[#F7F2E8]/12 bg-[#1E140E] p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#8CA46B]">
                <Sticker className="h-3.5 w-3.5" />
                Selo Redondo / Adesivo (1080×1080px)
              </span>
              <h4 className="mt-1 font-serif text-2xl font-semibold text-[#F7F2E8]">
                Adesivo para Saquinhos & Potes
              </h4>
            </div>
            <div className="flex gap-1.5">
              {(['dark', 'light'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setStickerTheme(t)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                    stickerTheme === t
                      ? 'bg-[#C98A4B] text-[#140D09]'
                      : 'bg-[#140D09] text-[#F7F2E8]/70'
                  }`}
                >
                  {t === 'dark' ? 'Escuro' : 'Claro'}
                </button>
              ))}
            </div>
          </div>

          <div className="my-5 flex justify-center rounded-2xl bg-[#140D09] p-4">
            <canvas
              ref={stickerCanvasRef}
              className="h-56 w-56 rounded-full shadow-xl"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                if (stickerCanvasRef.current) {
                  downloadCanvasAsPng(
                    stickerCanvasRef.current,
                    `adesivo-kafe-${stickerTheme}.png`
                  );
                }
              }}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#C98A4B] px-4 py-2.5 text-xs font-bold text-[#140D09]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Baixar PNG</span>
            </button>
            <button
              type="button"
              onClick={() => {
                downloadSvgString(
                  buildRoundStickerSvg(stickerTheme),
                  `adesivo-kafe-${stickerTheme}.svg`
                );
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#C98A4B]/40 px-4 py-2.5 text-xs font-semibold text-[#DFA566]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>SVG</span>
            </button>
          </div>
        </div>

        {/* Banners da Barraca & Logos Horizontais */}
        <div className="space-y-4 rounded-3xl border border-[#F7F2E8]/12 bg-[#1E140E] p-6 lg:col-span-7">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#DFA566]">
              Faixa da Barraca / Cartões / Perfil (1600×640px)
            </span>
            <h4 className="mt-1 font-serif text-2xl font-semibold text-[#F7F2E8]">
              Logos Completos com Contatos de Paulo Cesar
            </h4>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-[#140D09] p-3">
              <canvas ref={bannerDarkRef} className="w-full rounded-xl" />
              <div className="mt-2.5 flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    bannerDarkRef.current &&
                    downloadCanvasAsPng(
                      bannerDarkRef.current,
                      'kafe-banner-escuro.png'
                    )
                  }
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-[#C98A4B] py-2 text-[11px] font-bold text-[#140D09]"
                >
                  <Download className="h-3 w-3" />
                  <span>PNG Escuro</span>
                </button>
                <a
                  href="/brand/kafe-logo-dark.svg"
                  download="kafe-logo-escuro.svg"
                  className="inline-flex items-center justify-center rounded-full border border-[#C98A4B]/40 px-3 py-2 text-[11px] font-semibold text-[#DFA566]"
                >
                  SVG
                </a>
              </div>
            </div>

            <div className="rounded-2xl bg-[#140D09] p-3">
              <canvas ref={bannerLightRef} className="w-full rounded-xl" />
              <div className="mt-2.5 flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    bannerLightRef.current &&
                    downloadCanvasAsPng(
                      bannerLightRef.current,
                      'kafe-banner-claro.png'
                    )
                  }
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-[#4E6137] py-2 text-[11px] font-bold text-white"
                >
                  <Download className="h-3 w-3" />
                  <span>PNG Claro</span>
                </button>
                <a
                  href="/brand/kafe-logo-light.svg"
                  download="kafe-logo-claro.svg"
                  className="inline-flex items-center justify-center rounded-full border border-[#F7F2E8]/25 px-3 py-2 text-[11px] font-semibold text-[#F7F2E8]"
                >
                  SVG
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F7F2E8]/10 bg-[#140D09] p-4">
            <div className="flex items-center gap-3">
              <KafeLogo variant="avatar" theme="dark" size="md" />
              <div className="text-xs">
                <p className="font-semibold text-[#F7F2E8]">
                  Avatar Instagram @kafeartesanal
                </p>
                <p className="text-[11px] text-[#F7F2E8]/60">
                  Pronto para foto de perfil do Instagram e WhatsApp Business
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <a
                href="/brand/kafe-logo-avatar.svg"
                download="kafe-avatar-instagram.svg"
                className="inline-flex items-center gap-1 rounded-full border border-[#C98A4B]/40 px-3.5 py-2 text-xs font-semibold text-[#DFA566] hover:bg-[#C98A4B]/15"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Avatar SVG</span>
              </a>
              <a
                href="/brand/kafe-mark.svg"
                download="kafe-simbolo.svg"
                className="inline-flex items-center gap-1 rounded-full border border-[#F7F2E8]/20 px-3.5 py-2 text-xs font-semibold text-[#F7F2E8]/80 hover:border-[#DFA566]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Símbolo SVG</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Pilares de Neuromarketing do Rebranding (exclusivo do Admin) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {NEURO_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className="rounded-2xl border border-[#F7F2E8]/10 bg-[#1E140E] p-5"
            >
              <Icon className="h-5 w-5 text-[#DFA566]" />
              <h4 className="mt-3 font-serif text-xl font-semibold text-[#F7F2E8]">
                {pillar.title}
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-[#F7F2E8]/70">
                {pillar.desc}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
