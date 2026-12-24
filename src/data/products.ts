export interface PriceTier {
  id: string;
  label: string;
  quantityBoxes: number;
  priceKz: string;
  numericPrice: number;
  highlight?: boolean;
}

export interface RollSizeOption {
  id: string;
  label: string;
  dimensions: string;
  scale: { x: number; y: number; z: number };
  description: string;
}

export interface ProductItem {
  id: 'papel-a4' | 'papel-a4-a1one' | 'rolo-fatura' | 'rolo-tpa' | 'fita-cola';
  name: string;
  category: string;
  subtitle: string;
  description: string;
  specs: string[];
  serviceNotes: string[];
  tiers: PriceTier[];
  sizes?: RollSizeOption[];
  accentColor: string;
}

export const BRAND_CONTACT = {
  name: 'P & S',
  tagline: 'SMART SOLUTIONS',
  phones: ['937 463 310', '957 897 892'],
  whatsappNumber: '244937463310',
  email: 'pssmartsolutions2025@gmail.com',
  address: 'Nova Urbanização, Rua Casas Gémeas, Cacuaco, Luanda',
};

export const PRODUCTS: ProductItem[] = [
  {
    id: 'papel-a4',
    name: 'Papel A4',
    category: 'Papelaria & Escritório',
    subtitle: 'Ultima Copy · 80g/m² · Alta Alvura',
    description:
      'Papel multifunções de qualidade superior para impressoras laser, jato de tinta e fotocopiadoras de alta velocidade. Corte preciso e zero encravamento.',
    specs: [
      'Formato A4 (210 × 297 mm)',
      'Gramagem: 80 g/m² · Brancura CIE 161',
      '500 folhas por resma · 5 resmas por caixa',
      'Embalagem resistente à humidade',
    ],
    serviceNotes: [
      'Entrega rápida em Luanda',
      'Condições especiais para grandes quantidades',
      'Faturação empresarial disponível',
    ],
    tiers: [
      { id: '1x', label: '1 caixa', quantityBoxes: 1, priceKz: '18.500 Kz', numericPrice: 18500 },
      { id: '5x', label: '5 caixas (cada)', quantityBoxes: 5, priceKz: '17.500 Kz', numericPrice: 17500 },
      {
        id: '10x',
        label: '10 caixas (cada)',
        quantityBoxes: 10,
        priceKz: '16.500 Kz',
        numericPrice: 16500,
        highlight: true,
      },
    ],
    accentColor: '#F5B800',
  },
  {
    id: 'papel-a4-a1one',
    name: 'Papel A4 · A1One',
    category: 'Papelaria & Escritório',
    subtitle: 'A1One Multi-Purpose · 80g/m² · 500 Folhas/Resma',
    description:
      'Papel branco multiusos A1One de alta qualidade para fotocópias, impressão laser, jato de tinta e fax. Embalagem selada de 5 resmas por caixa.',
    specs: [
      'Formato A4 (210 × 297 mm)',
      'Gramagem: 80 g/m² · PEFC Certificado',
      '500 folhas por resma · 5 resmas por caixa',
      'Photocopy · Laser · Inkjet · Fax',
    ],
    serviceNotes: [
      'Entrega rápida em Luanda',
      'Condições especiais para grandes quantidades',
      'Faturação empresarial disponível',
    ],
    tiers: [
      { id: '1x', label: '1 caixa', quantityBoxes: 1, priceKz: '18.500 Kz', numericPrice: 18500 },
      { id: '5x', label: '5 caixas (cada)', quantityBoxes: 5, priceKz: '17.500 Kz', numericPrice: 17500 },
      {
        id: '10x',
        label: '10 caixas (cada)',
        quantityBoxes: 10,
        priceKz: '16.500 Kz',
        numericPrice: 16500,
        highlight: true,
      },
    ],
    accentColor: '#D61F26',
  },
  {
    id: 'rolo-fatura',
    name: 'Rolo de Fatura',
    category: 'Sistemas POS & Faturação',
    subtitle: 'Papel Térmico de Alta Definição · Livre de BPA',
    description:
      'Rolos térmicos profissionais para impressoras de talões, faturas e caixas registadoras. Impressão nítida, contraste elevado e proteção da cabeça térmica.',
    specs: [
      'Papel térmico premium 55 g/m²',
      'Núcleo rígido de cartão de alta resistência',
      'Revestimento anti-poeira e longa durabilidade',
      'Disponível em múltiplos tamanhos',
    ],
    serviceNotes: [
      'Compatível com impressoras Epson, Star, Bematech e similares',
      'Entrega direta ao seu estabelecimento',
      'Descontos progressivos por volume',
    ],
    sizes: [
      {
        id: '80x80',
        label: '80mm × 80m',
        dimensions: '80 mm largura · 80 m comprimento',
        scale: { x: 1.0, y: 1.0, z: 1.0 },
        description: 'Formato padrão grande para alto volume de faturação',
      },
      {
        id: '80x60',
        label: '80mm × 60m',
        dimensions: '80 mm largura · 60 m comprimento',
        scale: { x: 0.84, y: 0.96, z: 0.84 },
        description: 'Formato intermédio versátil para impressoras de balcão',
      },
      {
        id: '57x40',
        label: '57mm × 40m',
        dimensions: '57 mm largura · 40 m comprimento',
        scale: { x: 0.68, y: 0.72, z: 0.68 },
        description: 'Formato compacto para impressoras térmicas portáteis',
      },
    ],
    tiers: [
      { id: '1x', label: '1 caixa', quantityBoxes: 1, priceKz: '30.000 Kz', numericPrice: 30000 },
      { id: '5x', label: '5 caixas (cada)', quantityBoxes: 5, priceKz: '28.000 Kz', numericPrice: 28000 },
      {
        id: '10x',
        label: '10 caixas (cada)',
        quantityBoxes: 10,
        priceKz: '26.000 Kz',
        numericPrice: 26000,
        highlight: true,
      },
    ],
    accentColor: '#2563EB',
  },
  {
    id: 'rolo-tpa',
    name: 'Rolo de TPA',
    category: 'Terminais de Pagamento',
    subtitle: 'Papel Térmico Multicaixa & POS Móveis',
    description:
      'Rolos compactos de elevada sensibilidade térmica concebidos especificamente para terminais TPA (Multicaixa), garantindo comprovativos claros e sem falhas.',
    specs: [
      'Dimensão padrão: 57mm × 40mm',
      'Papel térmico ultra-suave sem libertação de pó',
      'Sinalização visual de fim de rolo',
      'Embalagem protetora contra luz e humidade',
    ],
    serviceNotes: [
      'Compatível com todos os terminais TPA em Angola',
      'Stock permanente para reposição imediata',
      'Preços especiais para redes comerciais',
    ],
    tiers: [
      { id: '1x', label: '1 caixa', quantityBoxes: 1, priceKz: '14.000 Kz', numericPrice: 14000 },
      { id: '5x', label: '5 caixas (cada)', quantityBoxes: 5, priceKz: '12.500 Kz', numericPrice: 12500 },
      {
        id: '10x',
        label: '10 caixas (cada)',
        quantityBoxes: 10,
        priceKz: '11.500 Kz',
        numericPrice: 11500,
        highlight: true,
      },
    ],
    accentColor: '#081B5B',
  },
  {
    id: 'fita-cola',
    name: 'Fita Cola',
    category: 'Embalagem & Logística',
    subtitle: 'DURA · Âmbar & Transparente · Caixa 72 Unidades',
    description:
      'Fita cola industrial DURA disponível em dois acabamentos (Âmbar e Transparente), com cola acrílica de forte fixação instantânea para selagem de caixas e logística.',
    specs: [
      'Dois tipos: Âmbar & Transparente',
      'Dimensão: 48 mm × 50 m / 100 m',
      'Caixa fechada com 72 unidades',
      'Cola acrílica de alta aderência',
    ],
    serviceNotes: [
      'Excelente aderência em cartão canelado',
      'Fornecimento em caixas fechadas',
      'Entrega programada para empresas',
    ],
    tiers: [
      { id: '1x', label: '1 caixa', quantityBoxes: 1, priceKz: '23.000 Kz', numericPrice: 23000 },
      { id: '5x', label: '5 caixas (cada)', quantityBoxes: 5, priceKz: '21.500 Kz', numericPrice: 21500 },
      {
        id: '10x',
        label: '10 caixas (cada)',
        quantityBoxes: 10,
        priceKz: '20.000 Kz',
        numericPrice: 20000,
        highlight: true,
      },
    ],
    accentColor: '#D99B26',
  },
];

export function buildWhatsAppCheckoutUrl(
  product: ProductItem,
  tier: PriceTier,
  selectedSize?: RollSizeOption
): string {
  const lines = [
    `Olá *P & S Smart Solutions*! Gostaria de fazer uma encomenda:`,
    ``,
    `• *Produto:* ${product.name}`,
    ...(selectedSize ? [`• *Tamanho:* ${selectedSize.label}`] : []),
    `• *Quantidade:* ${tier.label}`,
    `• *Preço:* ${tier.priceKz}`,
    ``,
    `Aguardo confirmação de disponibilidade e entrega. Obrigado!`,
  ];
  return `https://wa.me/${BRAND_CONTACT.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}
