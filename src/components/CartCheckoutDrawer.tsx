import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import QRCode from 'qrcode';
import {
  X,
  Plus,
  Minus,
  Trash2,
  MapPin,
  Home,
  Bike,
  QrCode,
  Copy,
  Check,
  MessageCircle,
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';
import { useCart } from '../context/CartContext';
import { useStoreData } from '../context/StoreDataContext';
import { getNextOccurrence } from '../utils/fairSchedule';
import { createOrderCode, formatBRL, generatePixPayload } from '../utils/pix';
import { buildWhatsAppOrderUrl, type FulfillmentMode } from '../utils/whatsapp';

type CheckoutStep = 1 | 2 | 3;
type DeliveryPreference = 'customer_calls' | 'seller_quotes';

export const CartCheckoutDrawer: React.FC = () => {
  const {
    items,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    selectedFairId,
    setSelectedFairId,
    selectedFulfillmentMode,
    setSelectedFulfillmentMode,
    addToCart,
  } = useCart();

  const { activeProducts, recordOrder } = useStoreData();

  const [step, setStep] = useState<CheckoutStep>(1);
  const [fulfillmentMode, setFulfillmentMode] = useState<FulfillmentMode>(
    selectedFulfillmentMode
  );

  useEffect(() => {
    setFulfillmentMode(selectedFulfillmentMode);
  }, [selectedFulfillmentMode]);

  // Dados cliente
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Retirada na feira
  const selectedFair = useMemo(
    () =>
      STORE_CONFIG.fairs.find((f) => f.id === selectedFairId) ??
      STORE_CONFIG.fairs[0],
    [selectedFairId]
  );
  const selectedFairOccurrence = useMemo(
    () => getNextOccurrence(selectedFair),
    [selectedFair]
  );
  const [pickupSlot, setPickupSlot] = useState<string>(
    selectedFair.pickupSlots[0] ?? '18h30 – 20h00'
  );

  useEffect(() => {
    if (selectedFair.pickupSlots.length > 0) {
      setPickupSlot(selectedFair.pickupSlots[0]);
    }
  }, [selectedFair]);

  // Retirada fixa (Residencial União)
  const [fixedPickupDay, setFixedPickupDay] = useState('Hoje / Próximo dia útil');
  const [fixedPickupSlot, setFixedPickupSlot] = useState(
    STORE_CONFIG.fixedPickup.pickupSlots[0] ?? 'Manhã (09h00 – 12h00)'
  );

  // Delivery App
  const [deliveryApp, setDeliveryApp] = useState<'Uber Flash' | '99 Entrega'>(
    'Uber Flash'
  );
  const [deliveryPreference, setDeliveryPreference] =
    useState<DeliveryPreference>('customer_calls');
  const [deliveryWindow, setDeliveryWindow] = useState<string>(
    STORE_CONFIG.delivery.windows[0]?.label ?? 'Tarde (14h – 17h)'
  );
  const [streetAddress, setStreetAddress] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [complement, setComplement] = useState('');

  // Pix state
  const [orderCode, setOrderCode] = useState<string>(() => createOrderCode());
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedPix, setCopiedPix] = useState(false);

  useEffect(() => {
    if (items.length === 0 && step > 1) {
      setStep(1);
    }
  }, [items.length, step]);

  const pixPayload = useMemo(() => {
    if (subtotal <= 0) return '';
    return generatePixPayload({
      pixKey: STORE_CONFIG.pix.key,
      merchantName: STORE_CONFIG.pix.merchantName,
      merchantCity: STORE_CONFIG.pix.merchantCity,
      amount: subtotal,
      txid: orderCode,
      description: `Kafe ${orderCode}`,
    });
  }, [subtotal, orderCode]);

  useEffect(() => {
    if (!pixPayload || step !== 3) return;
    let active = true;
    QRCode.toDataURL(pixPayload, {
      width: 280,
      margin: 2,
      color: {
        dark: '#140D09',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [pixPayload, step]);

  const handleModeChange = (mode: FulfillmentMode) => {
    setFulfillmentMode(mode);
    setSelectedFulfillmentMode(mode);
  };

  const handleGoToPix = () => {
    setFormError(null);
    if (!customerName.trim()) {
      setFormError('Informe seu nome para identificarmos seu pacote.');
      return;
    }
    if (!customerPhone.trim() || customerPhone.replace(/\D/g, '').length < 8) {
      setFormError('Informe seu WhatsApp para enviarmos a confirmação.');
      return;
    }
    if (fulfillmentMode === 'app_delivery') {
      if (!streetAddress.trim() || !neighborhood.trim()) {
        setFormError(
          'Informe a rua/número e o bairro para o despacho via Uber Flash ou 99 Entrega.'
        );
        return;
      }
    }

    const newCode = createOrderCode();
    setOrderCode(newCode);

    const fulfillmentLabel =
      fulfillmentMode === 'fair_pickup'
        ? `${selectedFair.name} (${selectedFairOccurrence.formattedDate} · ${pickupSlot})`
        : fulfillmentMode === 'fixed_pickup'
          ? `Residencial União — Rua Francisco Darli Campos, 36 (${fixedPickupDay} · ${fixedPickupSlot})`
          : `${deliveryApp} — ${streetAddress}, ${neighborhood} (${deliveryWindow})`;

    const totalQty = items.reduce((acc, i) => acc + i.quantity, 0);

    recordOrder({
      orderCode: newCode,
      createdAt: new Date().toISOString(),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      fulfillmentMode,
      fulfillmentLabel,
      items: items.map((i) => ({
        productName: i.productName,
        weight: i.weight,
        grind: i.grind,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
      total: subtotal,
      totalQuantity: totalQty,
      status: 'pendente',
      source: 'site',
      notes: notes.trim() || undefined,
    });

    setStep(3);
  };

  const handleCopyPix = async () => {
    if (!pixPayload) return;
    try {
      await navigator.clipboard.writeText(pixPayload);
      setCopiedPix(true);
      window.setTimeout(() => setCopiedPix(false), 2600);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = pixPayload;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedPix(true);
      window.setTimeout(() => setCopiedPix(false), 2600);
    }
  };

  const whatsappUrl = useMemo(() => {
    return buildWhatsAppOrderUrl({
      orderCode,
      customerName: customerName.trim() || 'Cliente Kafé',
      customerPhone: customerPhone.trim(),
      fulfillmentMode,
      fairName: selectedFair.name,
      fairDate: `${selectedFairOccurrence.formattedDate} (${selectedFairOccurrence.relativeBadge})`,
      pickupSlot,
      fixedPickupDay,
      fixedPickupSlot,
      deliveryApp,
      deliveryPreference,
      deliveryWindow,
      streetAddress,
      neighborhood,
      complement,
      notes,
      items: items.map((i) => ({
        productName: i.productName,
        weight: i.weight,
        grind: i.grind,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
      total: subtotal,
    });
  }, [
    orderCode,
    customerName,
    customerPhone,
    fulfillmentMode,
    selectedFair.name,
    selectedFairOccurrence.formattedDate,
    selectedFairOccurrence.relativeBadge,
    pickupSlot,
    fixedPickupDay,
    fixedPickupSlot,
    deliveryApp,
    deliveryPreference,
    deliveryWindow,
    streetAddress,
    neighborhood,
    complement,
    notes,
    items,
    subtotal,
  ]);

  const comboProduct = activeProducts.find((p) => p.category === 'combo');

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-[#140D09]/70 backdrop-blur-sm"
          />

          {/* Painel Lateral */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-lg flex-col bg-[#F7F2E8] text-[#1E140E] shadow-2xl"
            aria-label="Sacola e Checkout Pix"
          >
            {/* Cabeçalho */}
            <div className="border-b border-[#2B1C13]/10 bg-[#140D09] px-6 py-5 text-[#F7F2E8]">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DFA566]">
                    Pedido Direto · {STORE_CONFIG.brand.owner}
                  </span>
                  <h2 className="font-serif text-2xl font-semibold">
                    {step === 1
                      ? 'Sua Sacola Kafé'
                      : step === 2
                        ? 'Agendar Retirada ou Delivery'
                        : 'Pagamento via Pix'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Fechar sacola"
                  className="rounded-full border border-[#F7F2E8]/20 p-2 text-[#F7F2E8]/80 transition hover:border-[#DFA566] hover:text-[#DFA566]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-[11px] font-semibold">
                {[
                  { n: 1, label: '1. Sacola' },
                  { n: 2, label: '2. Retirada / App' },
                  { n: 3, label: '3. Pix' },
                ].map((s) => (
                  <div
                    key={s.n}
                    className={`rounded-full px-2.5 py-1 text-center transition ${
                      step === s.n
                        ? 'bg-[#C98A4B] text-[#140D09]'
                        : step > s.n
                          ? 'bg-[#4E6137] text-white'
                          : 'bg-[#1E140E] text-[#F7F2E8]/45'
                    }`}
                  >
                    {s.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Corpo Rolável */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {/* ETAPA 1: SACOLA */}
              {step === 1 && (
                <div>
                  {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-14 text-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EDE4D3] text-[#9E4229]">
                        <ShoppingBag className="h-7 w-7" />
                      </div>
                      <h3 className="mt-4 font-serif text-2xl font-semibold">
                        Sua sacola ainda está vazia
                      </h3>
                      <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#1E140E]/70">
                        Escolha um café 100% Arábica de Heliodora-MG ou experimente
                        nosso Combo Ritual da Feira.
                      </p>

                      {comboProduct && comboProduct.variants[0] && (
                        <button
                          type="button"
                          onClick={() =>
                            addToCart(
                              comboProduct,
                              comboProduct.variants[0].weight,
                              comboProduct.defaultGrind
                            )
                          }
                          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#9E4229] px-5 py-3 text-xs font-semibold text-white shadow-md transition hover:bg-[#82331E]"
                        >
                          <Sparkles className="h-4 w-4" />
                          <span>
                            Adicionar {comboProduct.name} (
                            {formatBRL(comboProduct.variants[0].price)})
                          </span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {items.map((item) => (
                        <div
                          key={item.key}
                          className="flex gap-3.5 rounded-2xl border border-[#2B1C13]/10 bg-white p-3.5 shadow-sm"
                        >
                          <img
                            src={item.image}
                            alt={item.productName}
                            className="h-20 w-20 shrink-0 rounded-xl object-cover"
                          />
                          <div className="flex flex-1 flex-col justify-between">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-serif text-lg font-semibold leading-tight">
                                  {item.productName}
                                </h4>
                                <p className="text-[11px] font-semibold text-[#4E6137]">
                                  {item.weight}
                                </p>
                                <p className="text-[11px] text-[#1E140E]/65">
                                  {item.grind}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeItem(item.key)}
                                aria-label="Remover item"
                                className="text-[#1E140E]/40 transition hover:text-[#9E4229]"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>

                            <div className="mt-2 flex items-center justify-between">
                              <div className="inline-flex items-center gap-2 rounded-full border border-[#2B1C13]/15 bg-[#F7F2E8] px-2 py-0.5">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.key, -1)}
                                  aria-label="Diminuir quantidade"
                                  className="p-1 text-[#1E140E]/70 hover:text-[#1E140E]"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="w-4 text-center text-xs font-bold">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.key, 1)}
                                  aria-label="Aumentar quantidade"
                                  className="p-1 text-[#1E140E]/70 hover:text-[#1E140E]"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>

                              <span className="font-serif text-lg font-bold">
                                {formatBRL(item.unitPrice * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}

                      <div className="rounded-2xl border border-[#4E6137]/25 bg-[#4E6137]/10 p-4 text-xs text-[#2B1C13]">
                        <strong className="font-semibold text-[#3D4F2B]">
                          3 formas práticas de receber:
                        </strong>{' '}
                        Retirar na Feira Noturna/Domingo, retirar no endereço fixo
                        (Residencial União) ou receber via Uber Flash / 99 Entrega.
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ETAPA 2: MODALIDADE (3 OPÇÕES) */}
              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#1E140E]/65">
                      Como deseja receber?
                    </span>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => handleModeChange('fair_pickup')}
                        className={`flex flex-col items-start rounded-2xl border p-3 text-left transition ${
                          fulfillmentMode === 'fair_pickup'
                            ? 'border-[#3D4F2B] bg-[#3D4F2B] text-white shadow-md'
                            : 'border-[#2B1C13]/15 bg-white text-[#1E140E]'
                        }`}
                      >
                        <MapPin className="h-4 w-4" />
                        <span className="mt-2 text-[11px] font-bold leading-tight">
                          Retirar na Feira
                        </span>
                        <span className="mt-0.5 text-[10px] opacity-80">
                          Grátis
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleModeChange('fixed_pickup')}
                        className={`flex flex-col items-start rounded-2xl border p-3 text-left transition ${
                          fulfillmentMode === 'fixed_pickup'
                            ? 'border-[#1E140E] bg-[#1E140E] text-[#F7F2E8] shadow-md'
                            : 'border-[#2B1C13]/15 bg-white text-[#1E140E]'
                        }`}
                      >
                        <Home className="h-4 w-4" />
                        <span className="mt-2 text-[11px] font-bold leading-tight">
                          Residencial União
                        </span>
                        <span className="mt-0.5 text-[10px] opacity-80">
                          Ponto fixo
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleModeChange('app_delivery')}
                        className={`flex flex-col items-start rounded-2xl border p-3 text-left transition ${
                          fulfillmentMode === 'app_delivery'
                            ? 'border-[#9E4229] bg-[#9E4229] text-white shadow-md'
                            : 'border-[#2B1C13]/15 bg-white text-[#1E140E]'
                        }`}
                      >
                        <Bike className="h-4 w-4" />
                        <span className="mt-2 text-[11px] font-bold leading-tight">
                          Delivery App
                        </span>
                        <span className="mt-0.5 text-[10px] opacity-80">
                          Uber / 99
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Dados de contato */}
                  <div className="space-y-3 rounded-2xl border border-[#2B1C13]/10 bg-white p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#1E140E]/70">
                      Seus dados
                    </h4>
                    <div>
                      <label className="block text-xs font-medium text-[#1E140E]/80">
                        Seu nome completo *
                      </label>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Ex: Maria Clara"
                        className="mt-1 w-full rounded-xl border border-[#2B1C13]/18 bg-[#F7F2E8]/60 px-3 py-2 text-sm focus:border-[#C98A4B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#1E140E]/80">
                        WhatsApp para contato *
                      </label>
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="(12) 99999-9999"
                        className="mt-1 w-full rounded-xl border border-[#2B1C13]/18 bg-[#F7F2E8]/60 px-3 py-2 text-sm focus:border-[#C98A4B] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Opção 1: Retirada na Feira */}
                  {fulfillmentMode === 'fair_pickup' && (
                    <div className="space-y-3 rounded-2xl border border-[#2B1C13]/10 bg-white p-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#3D4F2B]">
                        Agendar retirada na barraca
                      </h4>

                      <div>
                        <label className="block text-xs font-medium text-[#1E140E]/80">
                          Escolha a feira
                        </label>
                        <select
                          value={selectedFairId}
                          onChange={(e) => setSelectedFairId(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#2B1C13]/18 bg-[#F7F2E8]/60 px-3 py-2 text-xs font-semibold focus:border-[#C98A4B] focus:outline-none"
                        >
                          {STORE_CONFIG.fairs.map((fair) => {
                            const occ = getNextOccurrence(fair);
                            return (
                              <option key={fair.id} value={fair.id}>
                                {fair.name} — {occ.formattedDate} ({occ.relativeBadge})
                              </option>
                            );
                          })}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#1E140E]/80">
                          Horário aproximado da retirada
                        </label>
                        <div className="mt-1.5 flex flex-wrap gap-2">
                          {selectedFair.pickupSlots.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setPickupSlot(slot)}
                              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                                pickupSlot === slot
                                  ? 'border-[#3D4F2B] bg-[#3D4F2B] text-white'
                                  : 'border-[#2B1C13]/15 bg-[#F7F2E8] text-[#1E140E]'
                              }`}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#F7F2E8] p-3 text-xs text-[#2B1C13]/85">
                        <p className="font-semibold">{selectedFair.address}</p>
                        <p className="mt-1 text-[11px] text-[#4E6137]">
                          ✓ Seu pacote já ficará separado com seu nome na barraca!
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Opção 2: Endereço Fixo Residencial União */}
                  {fulfillmentMode === 'fixed_pickup' && (
                    <div className="space-y-3 rounded-2xl border border-[#2B1C13]/10 bg-white p-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#1E140E]">
                        Retirada no Ponto Fixo — Residencial União
                      </h4>

                      <div className="rounded-xl bg-[#F7F2E8] p-3 text-xs text-[#1E140E]">
                        <p className="font-semibold">
                          📍 {STORE_CONFIG.fixedPickup.address}
                        </p>
                        <p className="mt-1 text-[11px] text-[#4E6137]">
                          {STORE_CONFIG.fixedPickup.note}
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#1E140E]/80">
                          Dia desejado para retirada
                        </label>
                        <input
                          type="text"
                          value={fixedPickupDay}
                          onChange={(e) => setFixedPickupDay(e.target.value)}
                          placeholder="Ex: Quinta-feira, 10/12"
                          className="mt-1 w-full rounded-xl border border-[#2B1C13]/18 bg-[#F7F2E8]/60 px-3 py-2 text-xs font-medium focus:border-[#C98A4B] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#1E140E]/80">
                          Período preferido
                        </label>
                        <div className="mt-1.5 flex flex-wrap gap-2">
                          {STORE_CONFIG.fixedPickup.pickupSlots.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setFixedPickupSlot(slot)}
                              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                                fixedPickupSlot === slot
                                  ? 'border-[#1E140E] bg-[#1E140E] text-[#F7F2E8]'
                                  : 'border-[#2B1C13]/15 bg-[#F7F2E8] text-[#1E140E]'
                              }`}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Opção 3: Delivery via App */}
                  {fulfillmentMode === 'app_delivery' && (
                    <div className="space-y-3 rounded-2xl border border-[#2B1C13]/10 bg-white p-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#9E4229]">
                        Delivery via Uber Flash / 99 Entrega
                      </h4>

                      <p className="rounded-xl bg-[#F7F2E8] p-2.5 text-[11px] text-[#1E140E]/75">
                        {STORE_CONFIG.delivery.originReference}
                      </p>

                      <div>
                        <label className="block text-xs font-medium text-[#1E140E]/80">
                          App de preferência
                        </label>
                        <div className="mt-1.5 grid grid-cols-2 gap-2">
                          {(['Uber Flash', '99 Entrega'] as const).map((app) => (
                            <button
                              key={app}
                              type="button"
                              onClick={() => setDeliveryApp(app)}
                              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                                deliveryApp === app
                                  ? 'border-[#1E140E] bg-[#1E140E] text-[#F7F2E8]'
                                  : 'border-[#2B1C13]/15 bg-[#F7F2E8]/60 text-[#1E140E]'
                              }`}
                            >
                              {app}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#1E140E]/80">
                          Rua, número *
                        </label>
                        <input
                          type="text"
                          value={streetAddress}
                          onChange={(e) => setStreetAddress(e.target.value)}
                          placeholder="Ex: Rua das Acácias, 240"
                          className="mt-1 w-full rounded-xl border border-[#2B1C13]/18 bg-[#F7F2E8]/60 px-3 py-2 text-sm focus:border-[#C98A4B] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-xs font-medium text-[#1E140E]/80">
                            Bairro *
                          </label>
                          <input
                            type="text"
                            value={neighborhood}
                            onChange={(e) => setNeighborhood(e.target.value)}
                            placeholder="Ex: Jardim Aquarius"
                            className="mt-1 w-full rounded-xl border border-[#2B1C13]/18 bg-[#F7F2E8]/60 px-3 py-2 text-sm focus:border-[#C98A4B] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#1E140E]/80">
                            Complemento
                          </label>
                          <input
                            type="text"
                            value={complement}
                            onChange={(e) => setComplement(e.target.value)}
                            placeholder="Apto / Bloco"
                            className="mt-1 w-full rounded-xl border border-[#2B1C13]/18 bg-[#F7F2E8]/60 px-3 py-2 text-sm focus:border-[#C98A4B] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#1E140E]/80">
                          Janela de envio desejada
                        </label>
                        <select
                          value={deliveryWindow}
                          onChange={(e) => setDeliveryWindow(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#2B1C13]/18 bg-[#F7F2E8]/60 px-3 py-2 text-xs font-semibold focus:border-[#C98A4B] focus:outline-none"
                        >
                          {STORE_CONFIG.delivery.windows.map((win) => (
                            <option key={win.id} value={win.label}>
                              {win.label} — {win.detail}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5 pt-1 text-xs">
                        <label className="flex cursor-pointer items-start gap-2 rounded-xl bg-[#F7F2E8] p-2.5">
                          <input
                            type="radio"
                            name="deliveryPref"
                            checked={deliveryPreference === 'customer_calls'}
                            onChange={() => setDeliveryPreference('customer_calls')}
                            className="mt-0.5 accent-[#9E4229]"
                          />
                          <span>
                            <strong>Eu mesmo chamo no app</strong> quando você avisar
                            no WhatsApp que o café está embalado.
                          </span>
                        </label>
                        <label className="flex cursor-pointer items-start gap-2 rounded-xl bg-[#F7F2E8] p-2.5">
                          <input
                            type="radio"
                            name="deliveryPref"
                            checked={deliveryPreference === 'seller_quotes'}
                            onChange={() => setDeliveryPreference('seller_quotes')}
                            className="mt-0.5 accent-[#9E4229]"
                          />
                          <span>
                            <strong>Combinar cotação/corrida pelo WhatsApp</strong> antes
                            de despachar.
                          </span>
                        </label>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-[#1E140E]/80">
                      Observações (opcional)
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ex: Moer 1 pacote fino e outro médio"
                      className="mt-1 w-full rounded-xl border border-[#2B1C13]/18 bg-white px-3 py-2 text-xs focus:border-[#C98A4B] focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <p className="rounded-xl bg-[#9E4229]/12 px-3.5 py-2.5 text-xs font-semibold text-[#9E4229]">
                      {formError}
                    </p>
                  )}
                </div>
              )}

              {/* ETAPA 3: PIX REAL + WHATSAPP */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#C98A4B]/35 bg-white p-5 text-center shadow-sm">
                    <div className="flex items-center justify-between border-b border-[#2B1C13]/10 pb-3 text-xs">
                      <span className="font-mono font-semibold text-[#9E4229]">
                        Pedido #{orderCode}
                      </span>
                      <span className="font-bold text-[#1E140E]">
                        Total: {formatBRL(subtotal)}
                      </span>
                    </div>

                    <p className="mt-3 text-xs text-[#1E140E]/75">
                      Escaneie o <strong>QR Code Pix</strong> abaixo no aplicativo do seu
                      banco (já vai com o valor exato):
                    </p>

                    <div className="my-4 flex justify-center">
                      {qrDataUrl ? (
                        <div className="rounded-2xl border border-[#2B1C13]/12 bg-white p-3 shadow-inner">
                          <img
                            src={qrDataUrl}
                            alt="QR Code Pix Kafé Artesanal"
                            className="h-48 w-48"
                          />
                        </div>
                      ) : (
                        <div className="flex h-48 w-48 items-center justify-center rounded-2xl bg-[#EDE4D3] text-xs">
                          Gerando QR Code...
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyPix}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold transition ${
                        copiedPix
                          ? 'bg-[#4E6137] text-white'
                          : 'bg-[#140D09] text-[#DFA566] hover:bg-[#2B1C13]'
                      }`}
                    >
                      {copiedPix ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>Código Pix Copia e Cola copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          <span>Copiar código Pix (Copia e Cola)</span>
                        </>
                      )}
                    </button>

                    <div className="mt-3 rounded-xl bg-[#F7F2E8] p-3 text-left text-[11px] text-[#1E140E]/75">
                      <p>
                        <strong>Recebedor:</strong> {STORE_CONFIG.pix.merchantName}
                      </p>
                      <p>
                        <strong>Chave Pix (Telefone):</strong>{' '}
                        <span className="font-mono">
                          {STORE_CONFIG.pix.keyDisplay}
                        </span>
                      </p>
                      <p className="mt-1 break-all font-mono text-[10px] opacity-65">
                        {pixPayload}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#4E6137]/30 bg-white p-4 text-xs">
                    <p className="font-semibold text-[#1E140E]">
                      Último passo: envie o resumo e o comprovante no WhatsApp
                    </p>
                    <p className="mt-1 text-[#1E140E]/70">
                      Ao clicar abaixo, abrimos o WhatsApp ({STORE_CONFIG.contact.whatsappDisplay}) de{' '}
                      <strong>{STORE_CONFIG.brand.owner}</strong> com todos os dados
                      do pedido já preenchidos.
                    </p>

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3.5 text-sm font-bold text-[#0F2417] shadow-md transition hover:brightness-95"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Confirmar Pedido no WhatsApp</span>
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Rodapé do Drawer */}
            {items.length > 0 && (
              <div className="border-t border-[#2B1C13]/12 bg-white px-6 py-4">
                <div className="mb-3 flex items-center justify-between text-sm">
                  <span className="text-[#1E140E]/70">Total do pedido</span>
                  <span className="font-serif text-2xl font-bold text-[#1E140E]">
                    {formatBRL(subtotal)}
                  </span>
                </div>

                {step === 1 && (
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1E140E] px-6 py-3.5 text-sm font-semibold text-[#F7F2E8] transition hover:bg-[#3D4F2B]"
                  >
                    <span>Agendar Retirada ou Delivery</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}

                {step === 2 && (
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center justify-center gap-1 rounded-full border border-[#2B1C13]/20 px-4 py-3 text-xs font-semibold text-[#1E140E]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Voltar</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleGoToPix}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#C98A4B] px-5 py-3 text-sm font-bold text-[#140D09] shadow-md transition hover:bg-[#DFA566]"
                    >
                      <QrCode className="h-4 w-4" />
                      <span>Gerar QR Code Pix</span>
                    </button>
                  </div>
                )}

                {step === 3 && (
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#2B1C13]/20 px-4 py-2.5 text-xs font-semibold text-[#1E140E]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Alterar endereço ou feira</span>
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
