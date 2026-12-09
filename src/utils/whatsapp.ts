import { STORE_CONFIG } from '../config/storeConfig';
import { formatBRL } from './pix';

export type FulfillmentMode = 'fair_pickup' | 'fixed_pickup' | 'app_delivery';

export interface OrderCartItem {
  productName: string;
  weight: string;
  grind: string;
  quantity: number;
  unitPrice: number;
}

export interface WhatsAppOrderPayload {
  orderCode: string;
  customerName: string;
  customerPhone: string;
  fulfillmentMode: FulfillmentMode;
  // Fair pickup fields
  fairName?: string;
  fairDate?: string;
  pickupSlot?: string;
  // Fixed pickup fields
  fixedPickupDay?: string;
  fixedPickupSlot?: string;
  // App delivery fields
  deliveryApp?: string;
  deliveryPreference?: 'customer_calls' | 'seller_quotes';
  deliveryWindow?: string;
  streetAddress?: string;
  neighborhood?: string;
  complement?: string;
  notes?: string;
  items: OrderCartItem[];
  total: number;
}

export function buildWhatsAppOrderUrl(payload: WhatsAppOrderPayload): string {
  const lines: string[] = [
    `☕ *NOVO PEDIDO — KAFÉ ARTESANAL*`,
    `*Código:* ${payload.orderCode}`,
    `*Cliente:* ${payload.customerName}`,
    `*WhatsApp:* ${payload.customerPhone}`,
    ``,
    `*Itens do pedido:*`,
  ];

  payload.items.forEach((item) => {
    lines.push(
      `• ${item.quantity}x ${item.productName} (${item.weight}) — ${item.grind} = ${formatBRL(
        item.unitPrice * item.quantity
      )}`
    );
  });

  lines.push(``);
  lines.push(`*Total via Pix:* ${formatBRL(payload.total)}`);
  lines.push(``);

  if (payload.fulfillmentMode === 'fair_pickup') {
    lines.push(`📍 *Modalidade:* Retirada Agendada na Barraca da Feira`);
    lines.push(`• *Feira:* ${payload.fairName}`);
    lines.push(`• *Data:* ${payload.fairDate}`);
    lines.push(`• *Horário previsto:* ${payload.pickupSlot}`);
  } else if (payload.fulfillmentMode === 'fixed_pickup') {
    lines.push(`🏠 *Modalidade:* Retirada Agendada — Residencial União`);
    lines.push(`• *Endereço:* ${STORE_CONFIG.fixedPickup.address}`);
    lines.push(`• *Dia combinado:* ${payload.fixedPickupDay || 'A combinar'}`);
    lines.push(`• *Período:* ${payload.fixedPickupSlot}`);
  } else {
    const prefText =
      payload.deliveryPreference === 'customer_calls'
        ? 'Cliente solicita o motorista quando o pedido estiver pronto'
        : 'Combinar cotação/envio pelo WhatsApp';
    lines.push(`🛵 *Modalidade:* Delivery via App (${payload.deliveryApp})`);
    lines.push(`• *Preferência:* ${prefText}`);
    lines.push(`• *Janela de despacho:* ${payload.deliveryWindow}`);
    lines.push(`• *Endereço:* ${payload.streetAddress}`);
    if (payload.neighborhood) {
      lines.push(`• *Bairro:* ${payload.neighborhood}`);
    }
    if (payload.complement) {
      lines.push(`• *Complemento:* ${payload.complement}`);
    }
  }

  if (payload.notes?.trim()) {
    lines.push(``);
    lines.push(`📝 *Observações:* ${payload.notes.trim()}`);
  }

  lines.push(``);
  lines.push(`✅ Estou enviando o comprovante do Pix logo abaixo!`);

  const encoded = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${STORE_CONFIG.contact.whatsappNumber}?text=${encoded}`;
}
