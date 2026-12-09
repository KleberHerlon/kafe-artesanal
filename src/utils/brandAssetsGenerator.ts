import { STORE_CONFIG, type CoffeeProduct } from '../config/storeConfig';

export interface LabelArtOptions {
  product: CoffeeProduct;
  weight: string;
  formatLabel: 'Torrado e Moído' | 'Torrado em Grãos';
  theme: 'light' | 'dark';
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 3
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawKafeMarkOnCanvas(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  scale: number,
  theme: 'light' | 'dark'
) {
  const strokePrimary = theme === 'dark' ? '#DFA566' : '#2B1C13';
  const strokeLeaf = theme === 'dark' ? '#8CA46B' : '#4E6137';
  const accentFill = theme === 'dark' ? '#C98A4B' : '#9E4229';

  ctx.save();
  ctx.translate(centerX - 32 * scale, centerY - 32 * scale);
  ctx.scale(scale, scale);

  // Aro pontilhado sutil
  ctx.save();
  ctx.beginPath();
  ctx.arc(32, 34, 24, 0, Math.PI * 2);
  ctx.strokeStyle = strokePrimary;
  ctx.globalAlpha = 0.24;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([3, 3]);
  ctx.stroke();
  ctx.restore();

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Grão 100% Arábica
  const bean = new Path2D(
    'M23.5 50.5C15.8 46.2 13.6 35.8 18.4 26.2C23.2 16.6 33.4 12.1 40.9 16.4C48.4 20.7 50.3 31.4 45.4 41.0C40.5 50.6 31.2 54.8 23.5 50.5Z'
  );
  ctx.strokeStyle = strokePrimary;
  ctx.lineWidth = 2.4;
  ctx.stroke(bean);

  // Fenda em S + vapor
  const cleft = new Path2D(
    'M24.2 49.8C29.4 44.2 27.6 37.2 31.8 32.0C35.8 27.0 34.4 20.2 39.8 15.8C42.2 13.8 44.8 10.6 43.2 7.2'
  );
  ctx.lineWidth = 2.2;
  ctx.stroke(cleft);

  // Folha verde-oliva
  const leaf = new Path2D(
    'M36.5 16.8C37.2 10.5 43.4 6.2 51.2 7.2C50.4 14.8 44.2 19.2 36.5 16.8Z'
  );
  ctx.strokeStyle = strokeLeaf;
  ctx.lineWidth = 2.1;
  ctx.stroke(leaf);

  const vein = new Path2D('M37.5 16.2C41.2 13.5 45.2 10.8 49.2 8.4');
  ctx.lineWidth = 1.4;
  ctx.stroke(vein);

  // Fruto cereja
  ctx.beginPath();
  ctx.arc(48.5, 19.5, 2.3, 0, Math.PI * 2);
  ctx.fillStyle = accentFill;
  ctx.fill();

  ctx.restore();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function renderProductLabelToCanvas(
  canvas: HTMLCanvasElement,
  options: LabelArtOptions
): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const W = 1200;
  const H = 1600;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isDark = options.theme === 'dark';
  const bg = isDark ? '#140D09' : '#F7F2E8';
  const cardBg = isDark ? '#1E140E' : '#FFFFFF';
  const textMain = isDark ? '#F7F2E8' : '#1E140E';
  const textMuted = isDark ? 'rgba(247,242,232,0.74)' : 'rgba(30,20,14,0.72)';
  const accent = isDark ? '#DFA566' : '#9E4229';
  const olive = isDark ? '#8CA46B' : '#4E6137';
  const borderCol = isDark ? 'rgba(223,165,102,0.38)' : 'rgba(43,28,19,0.22)';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Moldura dupla editorial
  drawRoundedRect(ctx, 42, 42, W - 84, H - 84, 40);
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 4;
  ctx.stroke();

  drawRoundedRect(ctx, 64, 64, W - 128, H - 128, 30);
  ctx.strokeStyle = olive;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Selo superior
  ctx.textAlign = 'center';
  ctx.fillStyle = olive;
  ctx.font = '600 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('100% ARÁBICA · COLHEITA MANUAL · HELIODORA - MG', W / 2, 132);

  // Novo Emblema Kafé
  drawKafeMarkOnCanvas(ctx, W / 2, 275, 3.1, options.theme);

  // Wordmark Kafé
  ctx.font = '600 132px "Cormorant Garamond", Georgia, serif';
  const kafWidth = ctx.measureText('Kaf').width;
  const eWidth = ctx.measureText('é').width;
  const startX = W / 2 - (kafWidth + eWidth) / 2;
  ctx.textAlign = 'left';
  ctx.fillStyle = textMain;
  ctx.fillText('Kaf', startX, 468);
  ctx.fillStyle = accent;
  ctx.fillText('é', startX + kafWidth, 468);

  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = '600 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('CAFÉ ARTESANAL DO SUL DE MINAS', W / 2, 514);

  // Divisor elegante
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(160, 558);
  ctx.lineTo(W - 160, 558);
  ctx.stroke();

  // Nome do Café + Torra
  ctx.fillStyle = textMain;
  ctx.font = '700 62px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(options.product.name, W / 2, 642);

  ctx.fillStyle = olive;
  ctx.font = '600 25px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(
    `${options.product.roastLabel.toUpperCase()}  ·  ${options.formatLabel.toUpperCase()}`,
    W / 2,
    690
  );

  // Caixa Sensorial
  drawRoundedRect(ctx, 110, 735, W - 220, 395, 28);
  ctx.fillStyle = cardBg;
  ctx.fill();
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = accent;
  ctx.font = '700 22px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('NOTAS DE DEGUSTAÇÃO:', 155, 795);

  ctx.fillStyle = textMain;
  ctx.font = '600 28px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(options.product.tastingNotes.join('  •  '), 155, 838);

  ctx.fillStyle = accent;
  ctx.font = '700 21px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('AROMA:', 155, 902);
  ctx.fillStyle = textMuted;
  ctx.font = '500 23px "Plus Jakarta Sans", Arial, sans-serif';
  const aromaLines = wrapTextLines(ctx, options.product.aroma, W - 310, 2);
  aromaLines.forEach((line, idx) => {
    ctx.fillText(line, 155, 936 + idx * 30);
  });

  ctx.fillStyle = accent;
  ctx.font = '700 21px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('SABOR & FINALIZAÇÃO:', 155, 1022);
  ctx.fillStyle = textMuted;
  ctx.font = '500 23px "Plus Jakarta Sans", Arial, sans-serif';
  const flavorLines = wrapTextLines(
    ctx,
    `${options.product.flavor} ${options.product.aftertaste}`,
    W - 310,
    2
  );
  flavorLines.forEach((line, idx) => {
    ctx.fillText(line, 155, 1056 + idx * 30);
  });

  // Pill de Peso + Origem
  drawRoundedRect(ctx, 110, 1165, 290, 92, 22);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = isDark ? '#140D09' : '#FFFFFF';
  ctx.font = '700 40px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`PESO LÍQ. ${options.weight}`, 255, 1223);

  drawRoundedRect(ctx, 425, 1165, W - 535, 92, 22);
  ctx.fillStyle = cardBg;
  ctx.fill();
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = textMain;
  ctx.font = '600 24px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Sem misturebas · Secagem ao sol em terreiro', 425 + (W - 535) / 2, 1219);

  // Rodapé do Proprietário (Paulo Cesar de Oliveira)
  ctx.strokeStyle = borderCol;
  ctx.beginPath();
  ctx.moveTo(110, 1300);
  ctx.lineTo(W - 110, 1300);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = olive;
  ctx.font = '700 21px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('PRODUÇÃO & CURADORIA ARTESANAL', W / 2, 1348);

  ctx.fillStyle = textMain;
  ctx.font = '700 38px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(STORE_CONFIG.brand.owner, W / 2, 1396);

  ctx.fillStyle = accent;
  ctx.font = '700 26px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(
    `WhatsApp & Pix: ${STORE_CONFIG.contact.whatsappDisplay}   |   Instagram: ${STORE_CONFIG.brand.instagram}`,
    W / 2,
    1442
  );

  ctx.fillStyle = textMuted;
  ctx.font = '500 21px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(
    `Ponto de Retirada: ${STORE_CONFIG.fixedPickup.shortAddress} · São José dos Campos - SP`,
    W / 2,
    1486
  );
}

export function buildProductLabelSvg(options: LabelArtOptions): string {
  const isDark = options.theme === 'dark';
  const bg = isDark ? '#140D09' : '#F7F2E8';
  const cardBg = isDark ? '#1E140E' : '#FFFFFF';
  const textMain = isDark ? '#F7F2E8' : '#1E140E';
  const textMuted = isDark ? '#D5CBC0' : '#4E433B';
  const accent = isDark ? '#DFA566' : '#9E4229';
  const olive = isDark ? '#8CA46B' : '#4E6137';
  const borderCol = isDark ? '#6D4F32' : '#CFC3B2';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1600" viewBox="0 0 1200 1600" fill="none">
  <rect width="1200" height="1600" fill="${bg}"/>
  <rect x="42" y="42" width="1116" height="1516" rx="40" stroke="${borderCol}" stroke-width="4"/>
  <rect x="64" y="64" width="1072" height="1472" rx="30" stroke="${olive}" stroke-opacity="0.45" stroke-width="2"/>
  <text x="600" y="132" text-anchor="middle" fill="${olive}" font-family="Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="3">100% ARÁBICA · COLHEITA MANUAL · HELIODORA - MG</text>
  <g transform="translate(500, 175) scale(3.125)">
    <circle cx="32" cy="34" r="24" stroke="${isDark ? '#DFA566' : '#2B1C13'}" stroke-opacity="0.24" stroke-width="1.2" stroke-dasharray="3 3"/>
    <path d="M23.5 50.5C15.8 46.2 13.6 35.8 18.4 26.2C23.2 16.6 33.4 12.1 40.9 16.4C48.4 20.7 50.3 31.4 45.4 41.0C40.5 50.6 31.2 54.8 23.5 50.5Z" stroke="${isDark ? '#DFA566' : '#2B1C13'}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M24.2 49.8C29.4 44.2 27.6 37.2 31.8 32.0C35.8 27.0 34.4 20.2 39.8 15.8C42.2 13.8 44.8 10.6 43.2 7.2" stroke="${isDark ? '#DFA566' : '#2B1C13'}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M36.5 16.8C37.2 10.5 43.4 6.2 51.2 7.2C50.4 14.8 44.2 19.2 36.5 16.8Z" stroke="${olive}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M37.5 16.2C41.2 13.5 45.2 10.8 49.2 8.4" stroke="${olive}" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="48.5" cy="19.5" r="2.3" fill="${accent}"/>
  </g>
  <text x="600" y="468" text-anchor="middle" fill="${textMain}" font-family="Georgia, serif" font-size="132" font-weight="600">Kaf<tspan fill="${accent}">é</tspan></text>
  <text x="600" y="514" text-anchor="middle" fill="${accent}" font-family="Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="4">CAFÉ ARTESANAL DO SUL DE MINAS</text>
  <line x1="160" y1="558" x2="1040" y2="558" stroke="${borderCol}" stroke-width="2"/>
  <text x="600" y="642" text-anchor="middle" fill="${textMain}" font-family="Georgia, serif" font-size="62" font-weight="700">${escapeXml(options.product.name)}</text>
  <text x="600" y="690" text-anchor="middle" fill="${olive}" font-family="Arial, sans-serif" font-size="24" font-weight="700">${escapeXml(options.product.roastLabel.toUpperCase())} · ${escapeXml(options.formatLabel.toUpperCase())}</text>
  <rect x="110" y="735" width="980" height="395" rx="28" fill="${cardBg}" stroke="${borderCol}" stroke-width="2"/>
  <text x="155" y="795" fill="${accent}" font-family="Arial, sans-serif" font-size="22" font-weight="700">NOTAS DE DEGUSTAÇÃO:</text>
  <text x="155" y="838" fill="${textMain}" font-family="Arial, sans-serif" font-size="27" font-weight="600">${escapeXml(options.product.tastingNotes.join('  •  '))}</text>
  <text x="155" y="902" fill="${accent}" font-family="Arial, sans-serif" font-size="21" font-weight="700">AROMA:</text>
  <text x="155" y="938" fill="${textMuted}" font-family="Arial, sans-serif" font-size="22">${escapeXml(options.product.aroma.slice(0, 76))}</text>
  <text x="155" y="1020" fill="${accent}" font-family="Arial, sans-serif" font-size="21" font-weight="700">SABOR &amp; FINALIZAÇÃO:</text>
  <text x="155" y="1056" fill="${textMuted}" font-family="Arial, sans-serif" font-size="22">${escapeXml(options.product.flavor.slice(0, 76))}</text>
  <rect x="110" y="1165" width="290" height="92" rx="22" fill="${accent}"/>
  <text x="255" y="1223" text-anchor="middle" fill="${isDark ? '#140D09' : '#FFFFFF'}" font-family="Georgia, serif" font-size="38" font-weight="700">PESO LÍQ. ${escapeXml(options.weight)}</text>
  <rect x="425" y="1165" width="665" height="92" rx="22" fill="${cardBg}" stroke="${borderCol}" stroke-width="2"/>
  <text x="757" y="1219" text-anchor="middle" fill="${textMain}" font-family="Arial, sans-serif" font-size="23" font-weight="600">Sem misturebas · Secagem ao sol em terreiro</text>
  <line x1="110" y1="1300" x2="1090" y2="1300" stroke="${borderCol}" stroke-width="2"/>
  <text x="600" y="1348" text-anchor="middle" fill="${olive}" font-family="Arial, sans-serif" font-size="21" font-weight="700">PRODUÇÃO &amp; CURADORIA ARTESANAL</text>
  <text x="600" y="1396" text-anchor="middle" fill="${textMain}" font-family="Georgia, serif" font-size="38" font-weight="700">${escapeXml(STORE_CONFIG.brand.owner)}</text>
  <text x="600" y="1442" text-anchor="middle" fill="${accent}" font-family="Arial, sans-serif" font-size="25" font-weight="700">WhatsApp &amp; Pix: ${escapeXml(STORE_CONFIG.contact.whatsappDisplay)}  |  Instagram: ${escapeXml(STORE_CONFIG.brand.instagram)}</text>
  <text x="600" y="1486" text-anchor="middle" fill="${textMuted}" font-family="Arial, sans-serif" font-size="20">Ponto de Retirada: ${escapeXml(STORE_CONFIG.fixedPickup.shortAddress)} · São José dos Campos - SP</text>
</svg>`;
}

export async function renderRoundStickerToCanvas(
  canvas: HTMLCanvasElement,
  theme: 'dark' | 'light' = 'dark'
): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  const S = 1080;
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isDark = theme === 'dark';
  const bg = isDark ? '#140D09' : '#F7F2E8';
  const textMain = isDark ? '#F7F2E8' : '#1E140E';
  const accent = isDark ? '#DFA566' : '#9E4229';
  const olive = isDark ? '#8CA46B' : '#4E6137';

  ctx.clearRect(0, 0, S, S);
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S / 2 - 12, 0, Math.PI * 2);
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S / 2 - 42, 0, Math.PI * 2);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S / 2 - 64, 0, Math.PI * 2);
  ctx.strokeStyle = olive;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 10]);
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = olive;
  ctx.font = '700 24px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('100% ARÁBICA · HELIODORA - MG', S / 2, 188);

  drawKafeMarkOnCanvas(ctx, S / 2, 360, 4.1, theme);

  ctx.font = '600 144px "Cormorant Garamond", Georgia, serif';
  const kafW = ctx.measureText('Kaf').width;
  const eW = ctx.measureText('é').width;
  const x0 = S / 2 - (kafW + eW) / 2;
  ctx.textAlign = 'left';
  ctx.fillStyle = textMain;
  ctx.fillText('Kaf', x0, 590);
  ctx.fillStyle = accent;
  ctx.fillText('é', x0 + kafW, 590);

  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = '700 25px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('CAFÉ ARTESANAL · COLHEITA MANUAL', S / 2, 646);

  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(240, 690);
  ctx.lineTo(S - 240, 690);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = textMain;
  ctx.font = '700 38px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(STORE_CONFIG.brand.owner, S / 2, 755);

  ctx.fillStyle = accent;
  ctx.font = '700 29px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(`WhatsApp & Pix: ${STORE_CONFIG.contact.whatsappDisplay}`, S / 2, 810);

  ctx.fillStyle = olive;
  ctx.font = '600 24px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(STORE_CONFIG.brand.instagram, S / 2, 858);

  ctx.fillStyle = isDark ? 'rgba(247,242,232,0.68)' : 'rgba(30,20,14,0.72)';
  ctx.font = '500 20px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Rua Francisco Darli Campos, 36 · Res. União · SJC', S / 2, 912);
}

export function buildRoundStickerSvg(theme: 'dark' | 'light' = 'dark'): string {
  const isDark = theme === 'dark';
  const bg = isDark ? '#140D09' : '#F7F2E8';
  const textMain = isDark ? '#F7F2E8' : '#1E140E';
  const accent = isDark ? '#DFA566' : '#9E4229';
  const olive = isDark ? '#8CA46B' : '#4E6137';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080" fill="none">
  <circle cx="540" cy="540" r="528" fill="${bg}"/>
  <circle cx="540" cy="540" r="498" stroke="${accent}" stroke-width="6"/>
  <circle cx="540" cy="540" r="476" stroke="${olive}" stroke-width="3" stroke-dasharray="10 10"/>
  <text x="540" y="188" text-anchor="middle" fill="${olive}" font-family="Arial, sans-serif" font-size="24" font-weight="700" letter-spacing="3">100% ARÁBICA · HELIODORA - MG</text>
  <g transform="translate(408, 228) scale(4.1)">
    <circle cx="32" cy="34" r="24" stroke="${isDark ? '#DFA566' : '#2B1C13'}" stroke-opacity="0.24" stroke-width="1.2" stroke-dasharray="3 3"/>
    <path d="M23.5 50.5C15.8 46.2 13.6 35.8 18.4 26.2C23.2 16.6 33.4 12.1 40.9 16.4C48.4 20.7 50.3 31.4 45.4 41.0C40.5 50.6 31.2 54.8 23.5 50.5Z" stroke="${isDark ? '#DFA566' : '#2B1C13'}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M24.2 49.8C29.4 44.2 27.6 37.2 31.8 32.0C35.8 27.0 34.4 20.2 39.8 15.8C42.2 13.8 44.8 10.6 43.2 7.2" stroke="${isDark ? '#DFA566' : '#2B1C13'}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M36.5 16.8C37.2 10.5 43.4 6.2 51.2 7.2C50.4 14.8 44.2 19.2 36.5 16.8Z" stroke="${olive}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M37.5 16.2C41.2 13.5 45.2 10.8 49.2 8.4" stroke="${olive}" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="48.5" cy="19.5" r="2.3" fill="${accent}"/>
  </g>
  <text x="540" y="590" text-anchor="middle" fill="${textMain}" font-family="Georgia, serif" font-size="144" font-weight="600">Kaf<tspan fill="${accent}">é</tspan></text>
  <text x="540" y="646" text-anchor="middle" fill="${accent}" font-family="Arial, sans-serif" font-size="25" font-weight="700" letter-spacing="3.5">CAFÉ ARTESANAL · COLHEITA MANUAL</text>
  <line x1="240" y1="690" x2="840" y2="690" stroke="${accent}" stroke-opacity="0.45" stroke-width="2"/>
  <text x="540" y="755" text-anchor="middle" fill="${textMain}" font-family="Georgia, serif" font-size="38" font-weight="700">${escapeXml(STORE_CONFIG.brand.owner)}</text>
  <text x="540" y="810" text-anchor="middle" fill="${accent}" font-family="Arial, sans-serif" font-size="28" font-weight="700">WhatsApp &amp; Pix: ${escapeXml(STORE_CONFIG.contact.whatsappDisplay)}</text>
  <text x="540" y="858" text-anchor="middle" fill="${olive}" font-family="Arial, sans-serif" font-size="24" font-weight="600">${escapeXml(STORE_CONFIG.brand.instagram)}</text>
  <text x="540" y="912" text-anchor="middle" fill="${textMain}" fill-opacity="0.72" font-family="Arial, sans-serif" font-size="20">Rua Francisco Darli Campos, 36 · Res. União · SJC</text>
</svg>`;
}

export async function renderHorizontalBannerToCanvas(
  canvas: HTMLCanvasElement,
  theme: 'dark' | 'light'
): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  const W = 1600;
  const H = 640;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isDark = theme === 'dark';
  const bg = isDark ? '#140D09' : '#F7F2E8';
  const textMain = isDark ? '#F7F2E8' : '#1E140E';
  const accent = isDark ? '#DFA566' : '#9E4229';
  const olive = isDark ? '#8CA46B' : '#4E6137';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 32);
  ctx.strokeStyle = isDark ? 'rgba(223,165,102,0.35)' : 'rgba(43,28,19,0.18)';
  ctx.lineWidth = 3;
  ctx.stroke();

  drawKafeMarkOnCanvas(ctx, 290, 310, 5.2, theme);

  ctx.textAlign = 'left';
  ctx.font = '600 185px "Cormorant Garamond", Georgia, serif';
  const kafW = ctx.measureText('Kaf').width;
  ctx.fillStyle = textMain;
  ctx.fillText('Kaf', 520, 315);
  ctx.fillStyle = accent;
  ctx.fillText('é', 520 + kafW, 315);

  ctx.fillStyle = olive;
  ctx.font = '700 30px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('CAFÉ ARTESANAL 100% ARÁBICA · HELIODORA - MG', 525, 378);

  ctx.fillStyle = textMain;
  ctx.font = '700 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(
    `${STORE_CONFIG.brand.owner}   ·   WhatsApp & Pix: ${STORE_CONFIG.contact.whatsappDisplay}`,
    525,
    458
  );

  ctx.fillStyle = accent;
  ctx.font = '600 24px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText(
    `${STORE_CONFIG.brand.instagram}   ·   Retirada: ${STORE_CONFIG.fixedPickup.shortAddress} · SJC`,
    525,
    512
  );
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadSvgString(svgContent: string, filename: string) {
  const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  triggerBlobDownload(blob, filename);
}

export function downloadCanvasAsPng(canvas: HTMLCanvasElement, filename: string) {
  canvas.toBlob((blob) => {
    if (blob) {
      triggerBlobDownload(blob, filename);
    }
  }, 'image/png');
}
