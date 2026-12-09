/**
 * ============================================================================
 * CONFIGURAÇÃO CENTRAL DA LOJA — KAFÉ (CAFÉ ARTESANAL)
 * ============================================================================
 * Dados reais de Paulo Cesar de Oliveira / @kafeartesanal
 * ============================================================================
 */

export type ProductWeight =
  | '250g'
  | '500g'
  | 'Kit 2×250g + Coador'
  | 'Coador Individual'
  | 'Coador + Xícara'
  | string;

export interface SensoryProfile {
  roast: 1 | 2 | 3 | 4 | 5;      // 1 = Clara, 5 = Escura
  sweetness: 1 | 2 | 3 | 4 | 5;  // Doçura natural
  body: 1 | 2 | 3 | 4 | 5;       // Corpo / textura
  acidity: 1 | 2 | 3 | 4 | 5;    // Acidez brilhante
}

export interface ProductVariant {
  weight: ProductWeight;
  price: number;
  compareAtPrice?: number;
}

export interface CoffeeProduct {
  id: string;
  name: string;
  subtitle: string;
  category: 'cafe' | 'combo';
  roastLabel: string;
  origin: string;
  badge: string;
  tastingNotes: string[];
  aroma: string;
  flavor: string;
  aftertaste: string;
  acidityNote: string;
  bodyNote: string;
  process: string;
  altitude: string;
  description: string;
  brewSuggestions: string;
  image: string;
  isFeatured?: boolean;
  allowsGrindChoice: boolean;
  defaultGrind: string;
  active?: boolean;
  sensory: SensoryProfile;
  variants: ProductVariant[];
}

export interface FairLocation {
  id: string;
  name: string;
  neighborhood: string;
  weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  weekdayLabel: string;
  hoursLabel: string;
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
  address: string;
  reference: string;
  badge?: string;
  highlightNote: string;
  isSampleAddress?: boolean;
  active?: boolean;
  pickupSlots: string[];
  mapsUrl: string;
  wazeUrl: string;
}

export interface DeliveryWindow {
  id: string;
  label: string;
  detail: string;
}

export const GRIND_OPTIONS = [
  'Em Grãos (Inteiro)',
  'Moagem Média — Coador de Pano / Melitta',
  'Moagem Fina — Moka / Espresso',
  'Moagem Grossa — Prensa Francesa',
] as const;

export const STORE_CONFIG = {
  brand: {
    name: 'Kafé',
    subtitle: 'Café Artesanal',
    origin: 'Heliodora · Sul de Minas Gerais',
    variety: '100% Arábica',
    owner: 'Paulo Cesar de Oliveira',
    curator: 'Paulo Cesar de Oliveira',
    instagram: '@kafeartesanal',
    instagramUrl: 'https://www.instagram.com/kafeartesanal/',
  },

  contact: {
    whatsappNumber: '5512981387012',
    whatsappDisplay: '(12) 98138-7012',
    city: 'São José dos Campos - SP',
  },

  pix: {
    key: '+5512981387012',
    keyDisplay: '(12) 98138-7012',
    keyTypeLabel: 'Telefone / Pix Oficial',
    merchantName: 'PAULO CESAR DE OLIVEIRA',
    merchantCity: 'SAO JOSE CAMPOS',
  },

  fixedPickup: {
    title: 'Ponto Fixo de Retirada — Residencial União',
    neighborhood: 'Residencial União · São José dos Campos - SP',
    address:
      'Rua Francisco Darli Campos, 36 — Residencial União, São José dos Campos, SP',
    shortAddress: 'Rua Francisco Darli Campos, 36 · Residencial União',
    note: 'Retirada combinada com café fresco separado para você sem custo adicional.',
    pickupSlots: [
      'Manhã (09h00 – 12h00)',
      'Tarde (14h00 – 17h30)',
      'Início da Noite (18h00 – 19h30)',
    ],
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Rua+Francisco+Darli+Campos+36+Residencial+Uniao+Sao+Jose+dos+Campos',
    wazeUrl:
      'https://waze.com/ul?q=Rua+Francisco+Darli+Campos+36+Sao+Jose+dos+Campos&navigate=yes',
  },

  delivery: {
    supportedApps: ['Uber Flash', '99 Entrega'] as const,
    originReference:
      'Saída: São José dos Campos - SP · Direto da nossa torrefação / barraca',
    howItWorks:
      'Sem taxas abusivas de aplicativos de comida: você paga apenas o café via Pix e combinamos o envio rápido por Uber Flash ou 99 Entrega em São José dos Campos.',
    windows: [
      {
        id: 'manha',
        label: 'Manhã (09h – 12h)',
        detail: 'Despacho agendado em São José dos Campos',
      },
      {
        id: 'tarde',
        label: 'Tarde (14h – 17h)',
        detail: 'Despacho agendado em São José dos Campos',
      },
      {
        id: 'feira-noturna',
        label: 'Noite — Saída da Feira (18h – 21h)',
        detail: 'Despacho direto durante a Feira Noturna',
      },
    ] as DeliveryWindow[],
  },

  fairs: [
    {
      id: 'feira-noturna-centro-juventude',
      name: 'Feira Noturna — Centro da Juventude',
      neighborhood: 'Jardim América (Pavilhão)',
      weekday: 2, // Terça-feira
      weekdayLabel: 'Toda Terça-feira',
      hoursLabel: '17h00 às 22h00',
      startHour: 17,
      startMinute: 0,
      endHour: 22,
      endMinute: 0,
      address:
        'Rua Aurora Pinto da Cunha, 131 — Centro da Juventude (Pavilhão), Jardim América, São José dos Campos, SP',
      reference:
        'Barraca azul e branca com exposição dos grãos e moagem na hora',
      badge: 'Feira Noturna · Terça',
      highlightNote:
        'Café 100% puro sem misturebas — provou na hora, levou moído ou em grãos.',
      isSampleAddress: false,
      active: true,
      pickupSlots: ['17h30 – 18h30', '18h30 – 20h00', '20h00 – 21h30'],
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Rua+Aurora+Pinto+da+Cunha+131+Centro+da+Juventude+Sao+Jose+dos+Campos',
      wazeUrl:
        'https://waze.com/ul?q=Centro+da+Juventude+Sao+Jose+dos+Campos&navigate=yes',
    },
    {
      id: 'feira-noturna-parque-cidade',
      name: 'Feira Noturna — Parque da Cidade',
      neighborhood: 'Santana (Entrada Principal)',
      weekday: 3, // Quarta-feira
      weekdayLabel: 'Toda Quarta-feira',
      hoursLabel: '17h00 às 22h00',
      startHour: 17,
      startMinute: 0,
      endHour: 22,
      endMinute: 0,
      address:
        'Rua Olivo Gomes, s/nº (ao lado da entrada principal do Parque da Cidade) — Santana, São José dos Campos, SP',
      reference: 'Barraca Kafé Artesanal · Degustação de café coado na hora',
      badge: 'Feira Noturna · Quarta',
      highlightNote:
        'Reserve pelo Pix no site e passe apenas para retirar sem fila no horário de pico.',
      isSampleAddress: false,
      active: false, // Temporariamente inativa (apenas Jd. Satélite e Centro da Juventude ativos)
      pickupSlots: ['17h30 – 18h30', '18h30 – 20h00', '20h00 – 21h30'],
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Rua+Olivo+Gomes+Parque+da+Cidade+Santana+Sao+Jose+dos+Campos',
      wazeUrl:
        'https://waze.com/ul?q=Parque+da+Cidade+Santana+Sao+Jose+dos+Campos&navigate=yes',
    },
    {
      id: 'feira-domingo-satelite',
      name: 'Feira Livre de Domingo — Jardim Satélite',
      neighborhood: 'Jardim Satélite (Próx. Paróquia Espírito Santo)',
      weekday: 0, // Domingo
      weekdayLabel: 'Todo Domingo',
      hoursLabel: '07h00 às 13h00',
      startHour: 7,
      startMinute: 0,
      endHour: 13,
      endMinute: 0,
      address:
        'Próximo à Paróquia Espírito Santo — Jardim Satélite, São José dos Campos, SP',
      reference: 'Feira da manhã · Lotes frescos recém-torrados de Heliodora-MG',
      badge: 'Feira da Manhã · Domingo',
      highlightNote:
        'Ideal para garantir o café artesanal da semana inteira logo no domingo de manhã.',
      isSampleAddress: false,
      active: true,
      pickupSlots: ['07h30 – 09h00', '09h00 – 11h00', '11h00 – 12h45'],
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Paroquia+Espirito+Santo+Jardim+Satelite+Sao+Jose+dos+Campos',
      wazeUrl:
        'https://waze.com/ul?q=Paroquia+Espirito+Santo+Jardim+Satelite+Sao+Jose+dos+Campos&navigate=yes',
    },
  ] as FairLocation[],

  products: [
    {
      id: 'reserva-heliodora',
      name: 'Reserva Heliodora',
      subtitle: '100% Arábica · Colheita Manual na Peneira',
      category: 'cafe',
      roastLabel: 'Torra Média Equilibrada',
      origin: 'Heliodora - MG · Sul de Minas',
      badge: 'Clássico da Feira',
      tastingNotes: ['Chocolate ao leite', 'Caramelo dourado', 'Avelã tostada'],
      aroma: 'Doce e envolvente de açúcar mascavo, chocolate ao leite e amêndoa tostada.',
      flavor: 'Equilibrado, cremoso e naturalmente adocicado — dispensa açúcar na xícara.',
      aftertaste: 'Finalização limpa, macia e persistente de caramelo.',
      acidityNote: 'Suave e agradável (cítrica delicada)',
      bodyNote: 'Médio-alto, textura sedosa',
      process: 'Colheita manual seletiva & secagem natural em terreiro ao sol',
      altitude: '1.100m · Serra da Mantiqueira / Sul de Minas',
      description:
        'O favorito de quem conhece nossa barraca. Colhido à mão em Heliodora-MG e seco ao sol no terreiro para preservar doçura natural sem amargor.',
      brewSuggestions: 'Coador de pano mineiro, filtro Melitta, Hario V60 e Espresso.',
      image: '/images/product-graos.jpg',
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
        { weight: '250g', price: 28.0 },
        { weight: '500g', price: 50.0, compareAtPrice: 56.0 },
      ],
    },
    {
      id: 'terreiro-do-sol',
      name: 'Terreiro do Sol',
      subtitle: '100% Arábica · Encorpado & Sem Misturebas',
      category: 'cafe',
      roastLabel: 'Torra Média-Escura Artesanal',
      origin: 'Heliodora - MG · Secagem Tradicional',
      badge: 'Mais Aromático',
      tastingNotes: ['Cacau intenso', 'Rapadura mineira', 'Noz pecã'],
      aroma: 'Intenso e acolhedor de cacau torrado, rapadura quente e pão tostado.',
      flavor: 'Marcante, achocolatado e encorpado, sem sabor queimado nem adstringência.',
      aftertaste: 'Retrogosto prolongado de chocolate amargo e melaço.',
      acidityNote: 'Baixa (muito confortável ao paladar)',
      bodyNote: 'Alto e licoroso',
      process: 'Secagem lenta no terreiro virado no rodo de madeira',
      altitude: '1.080m · Heliodora - MG',
      description:
        'Para quem ama café forte de verdade, perfumando a casa inteira na hora do preparo. Puro grão Arábica selecionado sem casca nem palha.',
      brewSuggestions: 'Coador de pano tradicional, Cafeteira Italiana (Moka) e Espresso.',
      image: '/images/product-moido.jpg',
      allowsGrindChoice: true,
      defaultGrind: GRIND_OPTIONS[1],
      active: true,
      sensory: {
        roast: 4,
        sweetness: 4,
        body: 5,
        acidity: 2,
      },
      variants: [
        { weight: '250g', price: 28.0 },
        { weight: '500g', price: 50.0, compareAtPrice: 56.0 },
      ],
    },
    {
      id: 'cereja-descascado',
      name: 'Micro-Lote Cereja Peneira',
      subtitle: 'Colheita Seletiva de Frutos Maduros',
      category: 'cafe',
      roastLabel: 'Torra Clara-Média',
      origin: 'Heliodora - MG · Talhão Alto',
      badge: 'Edição Limitada',
      tastingNotes: ['Mel silvestre', 'Pêssego maduro', 'Flor de laranjeira'],
      aroma: 'Floral delicado com notas de mel de abelha, baunilha e frutas amarelas.',
      flavor: 'Vibrante, limpo e frutado com doçura refinada que brilha sem açúcar.',
      aftertaste: 'Fresco e adocicado lembrando chá de frutas e mel.',
      acidityNote: 'Brilhante e equilibrada',
      bodyNote: 'Médio e delicado',
      process: 'Colheita manual apenas dos grãos cereja maduros na peneira',
      altitude: '1.180m · Face ensolarada da serra',
      description:
        'Pequena produção separada a dedo durante a colheita. Xícara complexa e perfumada para quem gosta de explorar cafés especiais.',
      brewSuggestions: 'Hario V60, Chemex, Prensa Francesa e métodos filtrados puros.',
      image: '/images/product-graos.jpg',
      allowsGrindChoice: true,
      defaultGrind: GRIND_OPTIONS[0],
      active: true,
      sensory: {
        roast: 2,
        sweetness: 5,
        body: 3,
        acidity: 5,
      },
      variants: [
        { weight: '250g', price: 32.0 },
        { weight: '500g', price: 58.0, compareAtPrice: 64.0 },
      ],
    },
    {
      id: 'combo-ritual-feira',
      name: 'Combo Ritual da Feira',
      subtitle: '2 Pacotes 250g + Coador de Pano Mineiro',
      category: 'combo',
      roastLabel: 'Reserva Heliodora + Terreiro do Sol',
      origin: 'Pronto para o Ritual · Economize no Kit',
      badge: 'Mais Escolhido na Feira',
      tastingNotes: ['2× 250g (sua moagem)', 'Coador Individual incluso', 'Ideal para presentear'],
      aroma: 'Combinação completa: do caramelo suave ao cacau intenso mineiro.',
      flavor: 'Experiência dupla para variar entre o café da manhã e o da tarde.',
      aftertaste: 'Doçura prolongada de café fresco coado no pano.',
      acidityNote: 'Equilibrada',
      bodyNote: 'Médio a encorpado',
      process: 'Grãos 100% Arábica de Heliodora-MG + Coador artesanal da barraca',
      altitude: '1.100m · Sul de Minas Gerais',
      description:
        'Leve os dois rótulos mais pedidos da barraca junto com nosso Coador Individual de algodão (avulso R$ 20,00).',
      brewSuggestions: 'Coador de pano mineiro incluso — passe direto na xícara!',
      image: '/images/product-combo.jpg',
      isFeatured: true,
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
        {
          weight: 'Kit 2×250g + Coador',
          price: 69.9,
          compareAtPrice: 76.0,
        },
        {
          weight: 'Coador + Xícara',
          price: 40.0,
        },
      ],
    },
  ] as CoffeeProduct[],
};

export function getActiveFairs(): FairLocation[] {
  return STORE_CONFIG.fairs.filter((fair) => fair.active !== false);
}
