/**
 * Gerador oficial de Pix BR Code (EMVCo / Banco Central do Brasil)
 * com cálculo de CRC16-CCITT (polinômio 0x1021, inicial 0xFFFF).
 */

function stripAccentsAndClean(input: string, maxLen: number): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 .\-]/g, '')
    .trim()
    .toUpperCase()
    .slice(0, maxLen);
}

function formatTLV(id: string, value: string): string {
  const length = value.length.toString().padStart(2, '0');
  return `${id}${length}${value}`;
}

export function computeCRC16CCITT(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export interface PixPayloadParams {
  pixKey: string;
  merchantName: string;
  merchantCity: string;
  amount: number;
  txid: string;
  description?: string;
}

export function generatePixPayload({
  pixKey,
  merchantName,
  merchantCity,
  amount,
  txid,
  description,
}: PixPayloadParams): string {
  const cleanKey = pixKey.trim();
  const cleanName = stripAccentsAndClean(merchantName, 25) || 'KAFE ARTESANAL';
  const cleanCity = stripAccentsAndClean(merchantCity, 15) || 'SAO JOSE CAMPOS';
  const cleanTxid =
    txid
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase()
      .slice(0, 25) || 'KAFE001';

  let merchantAccountInfo =
    formatTLV('00', 'BR.GOV.BCB.PIX') + formatTLV('01', cleanKey);

  if (description) {
    const cleanDesc = stripAccentsAndClean(description, 40);
    if (cleanDesc) {
      merchantAccountInfo += formatTLV('02', cleanDesc);
    }
  }

  const additionalDataField = formatTLV('05', cleanTxid);

  let payload = '';
  payload += formatTLV('00', '01'); // Payload Format Indicator
  payload += formatTLV('26', merchantAccountInfo); // Merchant Account Information
  payload += formatTLV('52', '0000'); // Merchant Category Code
  payload += formatTLV('53', '986'); // Currency: BRL (986)

  if (amount > 0) {
    payload += formatTLV('54', amount.toFixed(2));
  }

  payload += formatTLV('58', 'BR'); // Country Code
  payload += formatTLV('59', cleanName); // Merchant Name
  payload += formatTLV('60', cleanCity); // Merchant City
  payload += formatTLV('62', additionalDataField); // Additional Data Field Template
  payload += '6304'; // CRC16 ID & Length

  const crc = computeCRC16CCITT(payload);
  return `${payload}${crc}`;
}

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function createOrderCode(): string {
  const now = new Date();
  const hh = now.getHours().toString().padStart(2, '0');
  const mm = now.getMinutes().toString().padStart(2, '0');
  const rand = Math.floor(100 + Math.random() * 900);
  return `KAFE${hh}${mm}${rand}`;
}
