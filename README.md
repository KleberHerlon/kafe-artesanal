# Kafé — Café Artesanal · E-commerce Sensorial & Dashboard Financeiro

Plataforma completa de vendas, gestão financeira e identidade visual para o **Kafé — Café Artesanal 100% Arábica** (Heliodora - MG → São José dos Campos - SP).

## Principais Recursos

### 1. Experiência de Compra & Neuromarketing (Vitrine Pública)
- **Animação Introdutória em Traço Contínuo:** evolução orgânica *Pé de Café → Semente 100% Arábica → Xícara Fumegante → Marca Kafé* com Framer Motion.
- **Sommelier de Bolso:** recomendação guiada por método de preparo e perfil sensorial.
- **Fichas Sensoriais Completas:** aroma, sabor, notas de degustação, finalização, acidez, corpo, altitude e processo de colheita manual.
- **Agenda das Feiras & Ponto Fixo:** cálculo automático da próxima feira com links Google Maps/Waze + retirada agendada no Residencial União + delivery sob demanda via **Uber Flash / 99 Entrega**.
- **Pix Nativo (EMVCo BR Code + CRC16-CCITT):** geração instantânea de QR Code e Copia & Cola no cliente + envio estruturado para o WhatsApp.

### 2. Painel Administrativo & Dashboard Financeiro (`#admin`)
- **Autenticação Segura:** login via **Supabase Auth** com verificação de `app_metadata.role = 'admin'` e políticas **Row Level Security (RLS)** no PostgreSQL.
- **Dashboard Financeiro & BI:**
  - KPIs em tempo real: **Receita Confirmada**, **Custos & Despesas Totais**, **Lucro Líquido Real**, **Margem Líquida (%)**, **Pedidos / Unidades** e **Ticket Médio**.
  - **Controle de Custos & Insumos:** lançamento de gastos categorizados (*Café / Torra, Embalagens, Adesivos & Rótulos, Coadores, Feira, Transporte, Outros*) com gráfico proporcional por categoria e exportação **CSV**.
  - **Ranking de Produtos & Canais:** volume e faturamento por item e modalidade (Feira / Retirada Fixa / Delivery App).
- **CRUD de Produtos & Upload de Imagens:** criação, edição, pausa e upload direto para o bucket público `kafe-images` no Supabase Storage.
- **Estúdio Privado de Rótulos & Adesivos:** geração e download em **PNG (alta resolução)** e **SVG vetorial** de rótulos de embalagem, selos redondos e banners com os dados oficiais do produtor.

### 3. Infraestrutura Cloud & Keep-Alive Anti-Pausa
- **Frontend & Edge:** hospedado na **Cloudflare Workers** (`Workers Static Assets`) com fallback SPA e observabilidade (logs e traces).
- **Banco de Dados & Storage:** **Supabase** (PostgreSQL + RLS + Auth + Storage).
- **Rotina Keep-Alive:** Worker Cron na Cloudflare (`kafe-keepalive`, cron `0 9 */3 * *`) + GitHub Actions redundante acionando Edge Function `keepalive` no Supabase (com throttle mínimo de 6h) para manter o banco ativo continuamente.

## Desenvolvimento Local

```bash
npm install
cp .env.example .env.local # configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
npm run dev
```
