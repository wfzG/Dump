import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  ShoppingCart,
  X,
  Plus,
  Minus,
  Trash2,
  Search,
  Check,
  Copy,
  ChevronDown,
  Upload,
  RotateCcw,
  Menu,
  Building2,
  Car,
  Bike,
  Backpack,
  UserCheck,
  Package,
  SlidersHorizontal,
} from 'lucide-react';

// ============================================================================
// CHAVE DE ARMAZENAMENTO LOCAL PARA ARTES PERSONALIZADAS
// ============================================================================
const STORAGE_KEY_ASSETS = 'osasco_rp_custom_assets_v2';

// Formatação de moeda em Real brasileiro
const formatBRL = (value) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);

// ============================================================================
// DADOS DOS 4 PLANOS VIP PRINCIPAIS (ESTILO CAIXA 3D SPRAY 4:5)
// ============================================================================
const VIP_PLANS = [
  {
    id: 'vip-elite',
    category: 'vips',
    name: 'VIP Elite',
    tierText: 'ELITE',
    price: 119.9,
    oldPrice: 149.9,
    shortDelivery: 'Pix com entrega automática',
    benefits: [
      'Prioridade na fila de entrada da cidade',
      'Veículos exclusivos da linha Elite',
      'Bônus de salário e garagem ampliada',
    ],
    theme: {
      accent: '#F0A824',
      accentStrong: '#D97706',
      light: '#FAF0D6',
      glow: 'rgba(240, 168, 36, 0.30)',
      borderHover: 'rgba(240, 168, 36, 0.58)',
      sprayA: '#F0A824',
      sprayB: '#B45309',
    },
  },
  {
    id: 'vip-policial',
    category: 'vips',
    name: 'VIP Policial',
    tierText: 'POLICIAL',
    price: 89.9,
    oldPrice: 119.9,
    shortDelivery: 'Pix com entrega automática',
    benefits: [
      'Viaturas descaracterizadas autorizadas',
      'Equipamentos táticos e acesso rápido ao batalhão',
      'Prioridade de entrada em ocorrências',
    ],
    theme: {
      accent: '#2463F0',
      accentStrong: '#1D4ED8',
      light: '#D2DCE8',
      glow: 'rgba(36, 99, 240, 0.32)',
      borderHover: 'rgba(36, 99, 240, 0.62)',
      sprayA: '#2463F0',
      sprayB: '#1E40AF',
    },
  },
  {
    id: 'vip-ilegal',
    category: 'vips',
    name: 'VIP Ilegal',
    tierText: 'ILEGAL',
    price: 89.9,
    oldPrice: 119.9,
    shortDelivery: 'Pix com entrega automática',
    benefits: [
      'Veículos discretos preparados para fuga',
      'Armazenamento reforçado e rádio codificado',
      'Prioridade na fila de conexão',
    ],
    theme: {
      accent: '#C7702E',
      accentStrong: '#9A4E18',
      light: '#F0E6D6',
      glow: 'rgba(199, 112, 46, 0.30)',
      borderHover: 'rgba(199, 112, 46, 0.58)',
      sprayA: '#C7702E',
      sprayB: '#7C2D12',
    },
  },
  {
    id: 'vip-osc',
    category: 'vips',
    name: 'VIP OSC',
    tierText: 'OSC',
    price: 149.9,
    oldPrice: 179.9,
    shortDelivery: 'Pix com entrega automática',
    benefits: [
      'Status máximo dentro de Osasco Roleplay',
      'Acesso completo aos benefícios e garagem especial',
      'Destaque exclusivo no Discord oficial',
    ],
    theme: {
      accent: '#DC2626',
      accentStrong: '#B91C1C',
      light: '#E0E5ED',
      glow: 'rgba(220, 38, 38, 0.34)',
      borderHover: 'rgba(220, 38, 38, 0.65)',
      sprayA: '#DC2626',
      sprayB: '#991B1B',
    },
  },
];

// ============================================================================
// PRODUTOS ADICIONAIS DO CATÁLOGO COMERCIAL
// ============================================================================
const EXTRA_PRODUCTS = [
  {
    id: 'carro-urbano',
    category: 'veiculos',
    name: 'Carro urbano esportivo',
    price: 49.9,
    description: 'Cupê ágil com pintura metálica e ajuste urbano pronto para garagem.',
    artType: 'car',
  },
  {
    id: 'moto-street',
    category: 'veiculos',
    name: 'Moto street',
    price: 34.9,
    description: 'Naked leve de resposta rápida ideal para o trânsito da cidade.',
    artType: 'bike',
  },
  {
    id: 'expansao-mochila',
    category: 'extras',
    name: 'Expansão mochila & guarda-roupa',
    price: 24.9,
    description: 'Mais espaço de inventário e slots extras para salvar seus conjuntos.',
    artType: 'bag',
  },
  {
    id: 'identidade-aparencia',
    category: 'extras',
    name: 'Identidade & aparência',
    price: 19.9,
    description: 'Ticket para ajustar visual, traços e dados de registro do personagem.',
    artType: 'id',
  },
  {
    id: 'combo-boas-vindas',
    category: 'combos',
    name: 'Combo boas-vindas',
    price: 59.9,
    description: 'Pacote inicial com expansão de mochila, identidade e bônus de partida.',
    artType: 'combo',
  },
];

// ============================================================================
// FAIXAS E DISPONIBILIDADE DO RESIDENCIAL IMPERIUM
// ============================================================================
const FLOOR_BANDS = [
  {
    id: 'band-low',
    label: '1º ao 5º andar',
    floors: [1, 2, 3, 4, 5],
    type: 'Apartamento padrão',
    price: 50,
    view: 'Alameda e piscina',
  },
  {
    id: 'band-mid',
    label: '6º ao 12º andar',
    floors: [6, 7, 8, 9, 10, 11, 12],
    type: 'Apartamento padrão',
    price: 50,
    view: 'Panorama urbano',
  },
  {
    id: 'band-high',
    label: '13º ao 20º andar',
    floors: [13, 14, 15, 16, 17, 18, 19, 20],
    type: 'Apartamento padrão',
    price: 50,
    view: 'Vista alta da cidade',
  },
  {
    id: 'band-pent',
    label: 'Coberturas 21º e 22º',
    floors: [21, 22],
    type: 'Cobertura panorâmica',
    price: 110,
    view: '360 graus sobre Osasco',
  },
];

const OCCUPIED_UNITS = new Set([
  '101', '203', '302', '404', '501', '602', '803', '904',
  '1101', '1203', '1404', '1602', '1801', '1903', '2102',
]);

const FAQ_ITEMS = [
  {
    q: 'Em quanto tempo recebo meus itens após o Pix?',
    a: 'A entrega é automática e leva poucos instantes após a confirmação do pagamento. Basta informar o seu ID da cidade corretamente no fechamento do pedido.',
  },
  {
    q: 'Como funciona a renovação dos planos VIP?',
    a: 'Os planos têm ciclo mensal sem cobrança automática no cartão. Quando o prazo terminar, você decide se quer renovar o mesmo plano ou migrar para outra categoria.',
  },
  {
    q: 'Como recebo a chave do Residencial Imperium?',
    a: 'Ao reservar uma unidade específica (por exemplo, Apto 1402), a chave fica vinculada ao seu ID da cidade após a confirmação do Pix. Em caso de dúvida, o síndico da torre auxilia na liberação.',
  },
  {
    q: 'Onde consigo suporte se digitar o ID errado?',
    a: 'Nossa equipe atende diretamente no Discord oficial de Osasco Roleplay. Guarde o comprovante do pedido e abra um chamado informando o ID incorreto e o correto.',
  },
];

// ============================================================================
// LOGO ORIGINAL HORIZONTAL "OSASCO" (FIEL À IMG_8121_2.png)
// Letras brancas em bloco angulado, extrusão/sombra interna preta 3D,
// contorno duplo vermelho carmesim (#DC2626), correntes preto-e-branco
// com fechos quadrados em arco e pingente do mapa/bandeira de SP no O final.
// ============================================================================
function OsascoWordmarkLogo({
  className = '',
  showSheen = false,
  uid = 'main',
  customSrc = null,
}) {
  if (customSrc) {
    const isVideo =
      customSrc.startsWith('data:video') || /\.(mp4|webm)(\?|$)/i.test(customSrc);
    return isVideo ? (
      <video
        src={customSrc}
        autoPlay
        loop
        muted
        playsInline
        className={`object-contain ${className}`}
      />
    ) : (
      <img
        src={customSrc}
        alt="Osasco Roleplay"
        className={`object-contain ${className}`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 640 205"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="OSASCO"
      style={{
        filter: showSheen
          ? 'drop-shadow(0 8px 22px rgba(220, 38, 38, 0.28))'
          : undefined,
      }}
    >
      <defs>
        <linearGradient id={`wordSheen-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(255,255,255,0)" />
          <stop offset="44%" stopColor="rgba(255,255,255,0)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.68)" />
          <stop offset="56%" stopColor="rgba(255,255,255,0)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          {showSheen && (
            <animateTransform
              attributeName="gradientTransform"
              type="translate"
              from="-1.2 0"
              to="1.6 0"
              dur="4.8s"
              repeatCount="indefinite"
            />
          )}
        </linearGradient>
        <clipPath id={`wordClip-${uid}`}>
          <path d="M24,62 L76,22 L126,38 L108,162 L52,182 L12,150 Z" />
          <path d="M138,34 L218,16 L216,66 L168,78 L216,104 L208,166 L124,180 L128,128 L172,116 L126,88 Z" />
          <path d="M236,174 L274,16 L328,16 L362,174 L318,174 L310,136 L284,136 L276,174 Z M291,98 L305,98 L298,58 Z" />
          <path d="M366,34 L444,16 L442,66 L394,78 L442,104 L434,166 L352,180 L356,128 L400,116 L354,88 Z" />
          <path d="M454,48 L516,18 L544,44 L526,82 L496,68 L484,116 L516,124 L536,162 L494,184 L446,158 Z" />
          <path d="M538,62 L590,22 L628,46 L618,158 L566,182 L524,152 Z" />
        </clipPath>
      </defs>

      {/* --- CAMADA 1: CONTORNO EXTERNO PRETO + VERMELHO CARMESIM DUPLO --- */}
      <g strokeLinejoin="round" strokeLinecap="round">
        {/* O */}
        <path
          d="M24,62 L76,22 L126,38 L108,162 L52,182 L12,150 Z"
          fill="#09090B"
          stroke="#09090B"
          strokeWidth="28"
        />
        <path
          d="M24,62 L76,22 L126,38 L108,162 L52,182 L12,150 Z"
          fill="#DC2626"
          stroke="#DC2626"
          strokeWidth="16"
        />
        {/* S */}
        <path
          d="M138,34 L218,16 L216,66 L168,78 L216,104 L208,166 L124,180 L128,128 L172,116 L126,88 Z"
          fill="#09090B"
          stroke="#09090B"
          strokeWidth="26"
        />
        <path
          d="M138,34 L218,16 L216,66 L168,78 L216,104 L208,166 L124,180 L128,128 L172,116 L126,88 Z"
          fill="#DC2626"
          stroke="#DC2626"
          strokeWidth="14"
        />
        {/* A */}
        <path
          d="M236,174 L274,16 L328,16 L362,174 L318,174 L310,136 L284,136 L276,174 Z"
          fill="#09090B"
          stroke="#09090B"
          strokeWidth="26"
        />
        <path
          d="M236,174 L274,16 L328,16 L362,174 L318,174 L310,136 L284,136 L276,174 Z"
          fill="#DC2626"
          stroke="#DC2626"
          strokeWidth="14"
        />
        {/* S */}
        <path
          d="M366,34 L444,16 L442,66 L394,78 L442,104 L434,166 L352,180 L356,128 L400,116 L354,88 Z"
          fill="#09090B"
          stroke="#09090B"
          strokeWidth="26"
        />
        <path
          d="M366,34 L444,16 L442,66 L394,78 L442,104 L434,166 L352,180 L356,128 L400,116 L354,88 Z"
          fill="#DC2626"
          stroke="#DC2626"
          strokeWidth="14"
        />
        {/* C */}
        <path
          d="M454,48 L516,18 L544,44 L526,82 L496,68 L484,116 L516,124 L536,162 L494,184 L446,158 Z"
          fill="#09090B"
          stroke="#09090B"
          strokeWidth="26"
        />
        <path
          d="M454,48 L516,18 L544,44 L526,82 L496,68 L484,116 L516,124 L536,162 L494,184 L446,158 Z"
          fill="#DC2626"
          stroke="#DC2626"
          strokeWidth="14"
        />
        {/* O */}
        <path
          d="M538,62 L590,22 L628,46 L618,158 L566,182 L524,152 Z"
          fill="#09090B"
          stroke="#09090B"
          strokeWidth="26"
        />
        <path
          d="M538,62 L590,22 L628,46 L618,158 L566,182 L524,152 Z"
          fill="#DC2626"
          stroke="#DC2626"
          strokeWidth="14"
        />
      </g>

      {/* --- CAMADA 2: FACE BRANCA ANGULADA + EXTRUSÃO/SOMBRA INTERNA PRETA --- */}
      <g stroke="#09090B" strokeWidth="5" strokeLinejoin="round">
        {/* O esquerdo */}
        <path d="M24,62 L76,22 L126,38 L108,162 L52,182 L12,150 Z" fill="#FAFAFA" />
        <polygon points="56,66 84,56 76,138 48,144" fill="#09090B" />
        <path d="M56,66 L84,56 L92,64 L64,74 Z" fill="#DC2626" stroke="none" />

        {/* S esquerdo */}
        <path
          d="M138,34 L218,16 L216,66 L168,78 L216,104 L208,166 L124,180 L128,128 L172,116 L126,88 Z"
          fill="#FAFAFA"
        />
        <polygon points="168,78 202,68 194,86 164,90" fill="#09090B" stroke="none" />
        <polygon points="128,128 164,116 156,134 128,142" fill="#09090B" stroke="none" />

        {/* A central */}
        <path
          d="M236,174 L274,16 L328,16 L362,174 L318,174 L310,136 L284,136 L276,174 Z"
          fill="#FAFAFA"
        />
        <polygon points="291,100 307,100 299,56" fill="#09090B" />
        <polygon points="299,56 307,100 314,96 304,52" fill="#DC2626" stroke="none" />

        {/* S direito */}
        <path
          d="M366,34 L444,16 L442,66 L394,78 L442,104 L434,166 L352,180 L356,128 L400,116 L354,88 Z"
          fill="#FAFAFA"
        />
        <polygon points="394,78 428,68 420,86 390,90" fill="#09090B" stroke="none" />

        {/* C */}
        <path
          d="M454,48 L516,18 L544,44 L526,82 L496,68 L484,116 L516,124 L536,162 L494,184 L446,158 Z"
          fill="#FAFAFA"
        />
        <polygon points="494,72 522,82 512,118 484,116" fill="#09090B" stroke="none" />

        {/* O direito */}
        <path d="M538,62 L590,22 L628,46 L618,158 L566,182 L524,152 Z" fill="#FAFAFA" />
        <polygon points="564,68 592,58 584,136 558,144" fill="#09090B" />
      </g>

      {/* Reflexo animado metálico sutil sobre as letras brancas */}
      {showSheen && (
        <rect
          x="0"
          y="0"
          width="640"
          height="200"
          fill={`url(#wordSheen-${uid})`}
          clipPath={`url(#wordClip-${uid})`}
        />
      )}

      {/* --- CAMADA 3: CORRENTES EM ARCO COM FECHOS QUADRADOS --- */}
      <g>
        {/* Sombra escura da corrente */}
        <path
          d="M36,56 Q86,104 134,58 Q186,106 238,52 Q298,108 358,52 Q414,104 468,54 Q526,106 584,60"
          stroke="#09090B"
          strokeWidth="8"
          strokeLinecap="round"
          fill="none"
        />
        {/* Cabo prateado/branco */}
        <path
          d="M36,56 Q86,104 134,58 Q186,106 238,52 Q298,108 358,52 Q414,104 468,54 Q526,106 584,60"
          stroke="#FAFAFA"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        {/* Filete vermelho sutil nos elos */}
        <path
          d="M36,56 Q86,104 134,58 Q186,106 238,52 Q298,108 358,52 Q414,104 468,54 Q526,106 584,60"
          stroke="#DC2626"
          strokeWidth="1.2"
          strokeDasharray="10 14"
          fill="none"
        />
        {/* Fechos quadrados nas pontas de cada arco */}
        {[
          [32, 52],
          [130, 54],
          [234, 48],
          [354, 48],
          [464, 50],
          [580, 56],
        ].map(([x, y], i) => (
          <g key={i} transform={`rotate(-12 ${x + 4} ${y + 4})`}>
            <rect
              x={x}
              y={y}
              width="10"
              height="10"
              fill="#FAFAFA"
              stroke="#09090B"
              strokeWidth="2.4"
            />
          </g>
        ))}
      </g>

      {/* --- CAMADA 4: PINGENTE DO MAPA / BANDEIRA DE SÃO PAULO NO O DIREITO --- */}
      <g transform="translate(514, 92)">
        {/* Argola de ligação na corrente */}
        <line x1="68" y1="-22" x2="64" y2="8" stroke="#09090B" strokeWidth="7" strokeLinecap="round" />
        <line x1="68" y1="-22" x2="64" y2="8" stroke="#FAFAFA" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="64" cy="10" r="6" fill="none" stroke="#09090B" strokeWidth="5" />
        <circle cx="64" cy="10" r="6" fill="none" stroke="#FAFAFA" strokeWidth="2.4" />

        {/* Silhueta oficial do mapa do estado de São Paulo */}
        <path
          d="M8,36 L22,22 L48,18 L74,24 L98,28 L112,38 L104,54 L88,62 L76,78 L58,86 L46,96 L36,88 L26,72 L12,62 L4,48 Z"
          fill="#09090B"
          stroke="#FAFAFA"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path
          d="M8,36 L22,22 L48,18 L74,24 L98,28 L112,38 L104,54 L88,62 L76,78 L58,86 L46,96 L36,88 L26,72 L12,62 L4,48 Z"
          fill="#09090B"
          stroke="#09090B"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Listras horizontais branco e preto dentro do mapa */}
        <clipPath id={`spMapClip-${uid}`}>
          <path d="M8,36 L22,22 L48,18 L74,24 L98,28 L112,38 L104,54 L88,62 L76,78 L58,86 L46,96 L36,88 L26,72 L12,62 L4,48 Z" />
        </clipPath>
        <g clipPath={`url(#spMapClip-${uid})`}>
          <rect x="0" y="16" width="118" height="84" fill="#FAFAFA" />
          {[22, 34, 46, 58, 70, 82].map((y) => (
            <rect key={y} x="0" y={y} width="118" height="6" fill="#09090B" />
          ))}
          {/* Cantão vermelho no canto superior esquerdo */}
          <rect x="0" y="16" width="52" height="34" fill="#DC2626" />
          {/* 4 estrelas amarelas */}
          {[
            [12, 24],
            [42, 24],
            [12, 43],
            [42, 43],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="2.6" fill="#FACC15" />
          ))}
          {/* Círculo branco com mapa do Brasil em azul */}
          <circle cx="27" cy="33.5" r="9.5" fill="#FAFAFA" />
          <path
            d="M23,28 L29,26 L34,31 L31,38 L27,41 L24,36 L21,32 Z"
            fill="#1D4ED8"
          />
        </g>
      </g>
    </svg>
  );
}

// ============================================================================
// EMBLEMA EMPILHADO SECUNDÁRIO "OSA / SCO" (TOPO DO IMPERIUM & FOOTER)
// ============================================================================
function OsaScoStackedEmblem({ className = '', customSrc = null }) {
  if (customSrc) {
    return (
      <img
        src={customSrc}
        alt="OSASCO"
        className={`object-contain ${className}`}
      />
    );
  }
  return (
    <svg
      viewBox="0 0 120 108"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="OSA SCO"
    >
      <rect
        x="6"
        y="6"
        width="108"
        height="96"
        rx="10"
        fill="#09090B"
        stroke="#DC2626"
        strokeWidth="3.5"
      />
      <text
        x="60"
        y="48"
        textAnchor="middle"
        fontFamily="'Barlow Condensed', sans-serif"
        fontWeight="800"
        fontStyle="italic"
        fontSize="40"
        letterSpacing="2"
        fill="#FAFAFA"
      >
        OSA
      </text>
      <path d="M18 55 H102" stroke="#DC2626" strokeWidth="2.5" />
      <text
        x="60"
        y="90"
        textAnchor="middle"
        fontFamily="'Barlow Condensed', sans-serif"
        fontWeight="800"
        fontStyle="italic"
        fontSize="40"
        letterSpacing="2"
        fill="#FAFAFA"
      >
        SCO
      </text>
      {/* Mini pingente SP no canto inferior direito */}
      <g transform="translate(80, 68) scale(0.24)">
        <path
          d="M8,36 L22,22 L48,18 L74,24 L98,28 L112,38 L104,54 L88,62 L76,78 L58,86 L46,96 L36,88 L26,72 L12,62 L4,48 Z"
          fill="#09090B"
          stroke="#FAFAFA"
          strokeWidth="6"
        />
        <rect x="10" y="20" width="40" height="28" fill="#DC2626" />
        <circle cx="30" cy="34" r="8" fill="#FAFAFA" />
      </g>
    </svg>
  );
}

// ============================================================================
// CAPA 4:5 DA CAIXA 3D COM SPRAY (USA A LOGO ORIGINAL "OSASCO" NO TOPO E NA CAIXA)
// Margens externas 100% limpas — ZERO texto vertical lateral.
// ============================================================================
function VipBoxCover({ plan, customSrc, customLogoSrc }) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, hovered: false });

  const handleMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 12,
      hovered: true,
    });
  };

  const handleLeave = () => setTilt({ rx: 0, ry: 0, hovered: false });

  const { theme, id, tierText } = plan;
  const uid = id.replace(/[^a-z]/g, '');

  const isVideo =
    customSrc &&
    (customSrc.startsWith('data:video') || /\.(mp4|webm)(\?|$)/i.test(customSrc));

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="relative w-full aspect-[4/5] rounded-lg overflow-hidden border border-white/10 select-none"
      style={{
        perspective: '900px',
        backgroundColor: '#0A0A0D',
        boxShadow: tilt.hovered
          ? `0 22px 44px -18px ${theme.glow}, 0 0 0 1px ${theme.borderHover}`
          : '0 12px 28px -18px rgba(0,0,0,0.9)',
        transition: 'box-shadow 260ms ease, border-color 260ms ease',
      }}
    >
      <div
        className="w-full h-full relative"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${tilt.hovered ? 1.02 : 1})`,
          transition: 'transform 180ms ease-out',
        }}
      >
        {customSrc ? (
          isVideo ? (
            <video
              src={customSrc}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <img
              src={customSrc}
              alt={`Capa ${plan.name}`}
              className="w-full h-full object-cover"
            />
          )
        ) : (
          <div className="relative w-full h-full">
            <svg
              viewBox="0 0 400 500"
              className="w-full h-full block"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label={`Caixa 3D ${plan.name}`}
            >
              <defs>
                <pattern
                  id={`halftone-${uid}`}
                  width="10"
                  height="10"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="2" cy="2" r="1.2" fill="#FFFFFF" fillOpacity="0.06" />
                </pattern>

                <radialGradient id={`bgGlow-${uid}`} cx="50%" cy="46%" r="58%">
                  <stop offset="0%" stopColor={theme.sprayA} stopOpacity="0.22" />
                  <stop offset="55%" stopColor="#121216" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#08080A" stopOpacity="1" />
                </radialGradient>

                <linearGradient id={`vipMetal-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="48%" stopColor={theme.light} />
                  <stop offset="52%" stopColor="#94A3B8" />
                  <stop offset="100%" stopColor={theme.light} />
                </linearGradient>

                <linearGradient id={`tierGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={theme.light} />
                  <stop offset="35%" stopColor={theme.accent} />
                  <stop offset="100%" stopColor={theme.accentStrong} />
                </linearGradient>

                <filter id={`sprayBlur-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="16" />
                </filter>

                <filter id={`softGlow-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="5.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                <linearGradient id={`boxFront-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#18181D" />
                  <stop offset="55%" stopColor="#0E0E12" />
                  <stop offset="100%" stopColor="#070709" />
                </linearGradient>
                <linearGradient id={`boxSide-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0C0C0F" />
                  <stop offset="100%" stopColor="#17171C" />
                </linearGradient>
                <linearGradient id={`boxTop-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#26262E" />
                  <stop offset="100%" stopColor="#121216" />
                </linearGradient>
              </defs>

              {/* Fundo obsidian fosco com meio-tom */}
              <rect width="400" height="500" fill="#09090B" />
              <rect width="400" height="500" fill={`url(#halftone-${uid})`} />
              <rect width="400" height="500" fill={`url(#bgGlow-${uid})`} />

              {/* Manchas diagonais de spray nos cantos */}
              <g filter={`url(#sprayBlur-${uid})`} opacity="0.62">
                <ellipse
                  cx="365"
                  cy="48"
                  rx="92"
                  ry="54"
                  transform="rotate(-24 365 48)"
                  fill={theme.sprayA}
                />
                <ellipse
                  cx="36"
                  cy="452"
                  rx="108"
                  ry="58"
                  transform="rotate(-28 36 452)"
                  fill={theme.sprayB}
                />
                <circle cx="88" cy="112" r="24" fill={theme.sprayA} opacity="0.35" />
              </g>

              {/* Poeira branca sutil e respingos de tinta */}
              <g fill={theme.light} opacity="0.45">
                <circle cx="48" cy="84" r="1.4" />
                <circle cx="62" cy="128" r="1.0" />
                <circle cx="348" cy="142" r="1.6" />
                <circle cx="332" cy="186" r="1.1" />
                <circle cx="360" cy="240" r="1.3" />
                <circle cx="42" cy="316" r="1.5" />
                <circle cx="72" cy="364" r="1.2" />
                <circle cx="342" cy="340" r="1.4" />
              </g>
              <g fill={theme.accent} opacity="0.58">
                <circle cx="318" cy="46" r="2.2" />
                <circle cx="338" cy="78" r="1.6" />
                <circle cx="378" cy="96" r="2.6" />
                <circle cx="64" cy="412" r="2.4" />
                <circle cx="96" cy="442" r="1.8" />
                <circle cx="24" cy="396" r="2.0" />
              </g>

              {/* Sombra projetada da caixa */}
              <polygon
                points="82,340 162,366 334,334 252,312"
                fill="#000000"
                opacity="0.72"
                filter={`url(#sprayBlur-${uid})`}
              />

              {/* ================= CAIXA 3D INCLINADA ================= */}
              <g transform="rotate(-2 200 220)">
                {/* Face superior */}
                <polygon
                  points="146,84 316,90 250,104 72,98"
                  fill={`url(#boxTop-${uid})`}
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="1"
                />

                {/* Face lateral esquerda */}
                <polygon
                  points="72,98 148,104 148,348 80,326"
                  fill={`url(#boxSide-${uid})`}
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1"
                />

                {/* Spray nas quinas da lateral */}
                <ellipse
                  cx="96"
                  cy="120"
                  rx="34"
                  ry="26"
                  fill={theme.sprayA}
                  opacity="0.48"
                  filter={`url(#sprayBlur-${uid})`}
                />
                <ellipse
                  cx="102"
                  cy="316"
                  rx="38"
                  ry="22"
                  fill={theme.sprayB}
                  opacity="0.38"
                  filter={`url(#sprayBlur-${uid})`}
                />

                {/* Código de barras vertical limpo + 4 cantoneiras em L */}
                <g transform="translate(88, 162)">
                  <path
                    d="M0 10 V0 H10"
                    stroke="#FAFAFA"
                    strokeWidth="1.4"
                    fill="none"
                    opacity="0.9"
                  />
                  <path
                    d="M36 0 H46 V10"
                    stroke="#FAFAFA"
                    strokeWidth="1.4"
                    fill="none"
                    opacity="0.9"
                  />
                  <path
                    d="M0 112 V122 H10"
                    stroke="#FAFAFA"
                    strokeWidth="1.4"
                    fill="none"
                    opacity="0.9"
                  />
                  <path
                    d="M36 122 H46 V112"
                    stroke="#FAFAFA"
                    strokeWidth="1.4"
                    fill="none"
                    opacity="0.9"
                  />
                  <g fill="#FAFAFA" opacity="0.92">
                    {[
                      [8, 3], [14, 2], [19, 4], [26, 2], [31, 5], [39, 2],
                      [44, 3], [51, 6], [60, 2], [65, 3], [71, 4], [78, 2],
                      [83, 5], [91, 2], [96, 4], [103, 2], [108, 5],
                    ].map(([y, h], i) => (
                      <rect key={i} x="8" y={y} width="30" height={h} />
                    ))}
                  </g>
                </g>

                {/* Face frontal principal da caixa */}
                <polygon
                  points="148,104 326,94 316,328 148,348"
                  fill={`url(#boxFront-${uid})`}
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="1.1"
                />

                {/* Spray nas bordas da face frontal */}
                <ellipse
                  cx="298"
                  cy="122"
                  rx="44"
                  ry="30"
                  fill={theme.sprayA}
                  opacity="0.45"
                  filter={`url(#sprayBlur-${uid})`}
                />
                <ellipse
                  cx="176"
                  cy="316"
                  rx="42"
                  ry="26"
                  fill={theme.sprayB}
                  opacity="0.34"
                  filter={`url(#sprayBlur-${uid})`}
                />

                {/* Brilho metálico na quina frontal */}
                <line
                  x1="148"
                  y1="104"
                  x2="148"
                  y2="348"
                  stroke={theme.light}
                  strokeWidth="1.2"
                  opacity="0.35"
                />

                {/* Texto "VIP" grande metálico na frente da caixa */}
                <text
                  x="236"
                  y="222"
                  textAnchor="middle"
                  fontFamily="'Barlow Condensed', sans-serif"
                  fontWeight="800"
                  fontStyle="italic"
                  fontSize="82"
                  letterSpacing="3"
                  fill={`url(#vipMetal-${uid})`}
                  stroke="#09090B"
                  strokeWidth="3"
                >
                  VIP
                </text>

                {/* Nome da categoria inclinado com brilho de spray */}
                <g transform="rotate(-7 236 262)" filter={`url(#softGlow-${uid})`}>
                  <text
                    x="236"
                    y="276"
                    textAnchor="middle"
                    fontFamily="'Barlow Condensed', sans-serif"
                    fontWeight="800"
                    fontStyle="italic"
                    fontSize={tierText.length > 5 ? '50' : '64'}
                    letterSpacing="2"
                    fill={`url(#tierGrad-${uid})`}
                    stroke="#09090B"
                    strokeWidth="2.5"
                  >
                    {tierText}
                  </text>
                  <path
                    d="M174 286 Q236 280 296 284"
                    stroke={theme.accent}
                    strokeWidth="4"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                </g>
              </g>

              {/* ================= TÍTULO EMPILHADO NA BASE ================= */}
              <text
                x="200"
                y="412"
                textAnchor="middle"
                fontFamily="'Barlow Condensed', sans-serif"
                fontWeight="800"
                fontSize="66"
                letterSpacing="2"
                fill={theme.accent}
              >
                VIP
              </text>
              <text
                x="200"
                y="474"
                textAnchor="middle"
                fontFamily="'Barlow Condensed', sans-serif"
                fontWeight="800"
                fontSize={tierText.length > 5 ? '70' : '82'}
                letterSpacing="2"
                fill={theme.light}
              >
                {tierText}
              </text>
            </svg>

            {/* Logo ORIGINAL "OSASCO" grande centralizada no topo do cartaz */}
            <div className="absolute top-[2.5%] left-1/2 -translate-x-1/2 w-[56%] pointer-events-none">
              <OsascoWordmarkLogo
                className="w-full h-auto"
                uid={`top-${uid}`}
                customSrc={customLogoSrc}
              />
            </div>

            {/* Logo ORIGINAL "OSASCO" menor inclinada na face frontal superior da caixa */}
            <div
              className="absolute top-[23.5%] left-[42.5%] w-[32%] pointer-events-none"
              style={{ transform: 'rotate(-2deg) skewY(-2deg)' }}
            >
              <OsascoWordmarkLogo
                className="w-full h-auto opacity-95"
                uid={`box-${uid}`}
                customSrc={customLogoSrc}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// ARTES DE ESTÚDIO PARA ITENS ADICIONAIS DO CATÁLOGO
// ============================================================================
function ExtraProductArt({ type }) {
  const Icon =
    type === 'car'
      ? Car
      : type === 'bike'
      ? Bike
      : type === 'bag'
      ? Backpack
      : type === 'id'
      ? UserCheck
      : Package;

  return (
    <div className="relative w-full aspect-[16/10] rounded-md overflow-hidden bg-[#141418] border border-white/[0.06] flex items-center justify-center">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(220,38,38,0.18), rgba(17,17,20,0) 68%)',
        }}
      />
      <Icon className="w-14 h-14 text-[#FAFAFA]/85 relative z-10" strokeWidth={1.5} />
    </div>
  );
}

// ============================================================================
// PARTÍCULAS SUTIS NO HERO
// ============================================================================
function HeroEmbersCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId = 0;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const embers = Array.from({ length: 34 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.9 + Math.random() * 1.9,
      vy: 0.25 + Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.25,
      alpha: 0.15 + Math.random() * 0.45,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const e of embers) {
        e.y -= e.vy;
        e.x += e.vx;
        if (e.y < -10) {
          e.y = canvas.height + 10;
          e.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220, 38, 38, ${e.alpha})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}

// ============================================================================
// TORRE RESIDENCIAL IMPERIUM (22 ANDARES INTERATIVA + EMBLEMA OSA / SCO)
// ============================================================================
function ImperiumTowerSVG({ selectedBandId, onSelectBand }) {
  const floors = Array.from({ length: 22 }, (_, idx) => 22 - idx);

  const getBandForFloor = (f) => {
    if (f >= 21) return 'band-pent';
    if (f >= 13) return 'band-high';
    if (f >= 6) return 'band-mid';
    return 'band-low';
  };

  return (
    <svg
      viewBox="0 0 420 560"
      className="w-full max-w-[400px] h-auto mx-auto block"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Torre Residencial Imperium com 22 andares"
    >
      <defs>
        <linearGradient id="skyTower" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#121217" />
          <stop offset="70%" stopColor="#0C0C10" />
          <stop offset="100%" stopColor="#09090B" />
        </linearGradient>
        <linearGradient id="glassCol" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="50%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id="poolWater" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
      </defs>

      <rect width="420" height="560" rx="12" fill="url(#skyTower)" />

      {/* Emblema empilhado OSA / SCO no topo da torre */}
      <g transform="translate(182, 14) scale(0.46)">
        <rect
          x="6"
          y="6"
          width="108"
          height="96"
          rx="10"
          fill="#09090B"
          stroke="#DC2626"
          strokeWidth="4.5"
        />
        <text
          x="60"
          y="48"
          textAnchor="middle"
          fontFamily="'Barlow Condensed', sans-serif"
          fontWeight="800"
          fontStyle="italic"
          fontSize="40"
          fill="#FAFAFA"
        >
          OSA
        </text>
        <line x1="18" y1="55" x2="102" y2="55" stroke="#DC2626" strokeWidth="3" />
        <text
          x="60"
          y="90"
          textAnchor="middle"
          fontFamily="'Barlow Condensed', sans-serif"
          fontWeight="800"
          fontStyle="italic"
          fontSize="40"
          fill="#FAFAFA"
        >
          SCO
        </text>
      </g>

      {/* Corpo principal da torre curva */}
      <rect
        x="116"
        y="68"
        width="188"
        height="398"
        rx="6"
        fill="url(#glassCol)"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="1"
      />

      {/* 22 andares com varandas onduladas */}
      {floors.map((floor, idx) => {
        const y = 74 + idx * 17.5;
        const bandId = getBandForFloor(floor);
        const isActive = selectedBandId === bandId;
        const wave = Math.sin(idx * 0.55) * 8;
        return (
          <g
            key={floor}
            onClick={() => onSelectBand(bandId)}
            className="cursor-pointer"
          >
            <rect
              x="116"
              y={y}
              width="188"
              height="16"
              fill={isActive ? 'rgba(220,38,38,0.22)' : 'transparent'}
            />
            <rect
              x="132"
              y={y + 3}
              width="26"
              height="8"
              rx="1"
              fill={floor % 3 === 0 ? '#FEF3C7' : '#38BDF8'}
              fillOpacity={isActive ? '0.45' : '0.18'}
            />
            <rect
              x="196"
              y={y + 3}
              width="28"
              height="8"
              rx="1"
              fill={floor % 2 === 0 ? '#FEF3C7' : '#64748B'}
              fillOpacity={isActive ? '0.45' : '0.16'}
            />
            <rect
              x="260"
              y={y + 3}
              width="26"
              height="8"
              rx="1"
              fill={floor % 4 === 0 ? '#FEF3C7' : '#38BDF8'}
              fillOpacity={isActive ? '0.45' : '0.18'}
            />
            <path
              d={`M ${108 + wave * 0.4} ${y + 13} Q 210 ${y + 18 + wave * 0.35} ${312 - wave * 0.4} ${y + 13}`}
              stroke={isActive ? '#FAFAFA' : '#D6D3D1'}
              strokeWidth={isActive ? '3.4' : '2.4'}
              fill="none"
              opacity={isActive ? '0.96' : '0.68'}
            />
          </g>
        );
      })}

      {/* Lobby envidraçado + letreiro dourado IMPERIUM */}
      <rect
        x="102"
        y="458"
        width="216"
        height="44"
        fill="#17171B"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="1"
      />
      <rect x="118" y="466" width="184" height="36" fill="#0F172A" />
      {[124, 158, 260, 294].map((x) => (
        <rect key={x} x={x} y="462" width="6" height="40" fill="#E7E5E4" />
      ))}
      <text
        x="210"
        y="476"
        textAnchor="middle"
        fontFamily="'Barlow Condensed', sans-serif"
        fontWeight="700"
        fontSize="14"
        letterSpacing="4"
        fill="#EAB308"
      >
        IMPERIUM
      </text>

      {/* Calçada portuguesa e piscina turquesa */}
      <rect x="28" y="502" width="364" height="44" rx="6" fill="#27272A" />
      <path
        d="M28 518 Q74 510 120 518 T212 518 T304 518 T392 518"
        stroke="#FAFAFA"
        strokeOpacity="0.16"
        strokeWidth="4"
        fill="none"
      />
      <path
        d="M28 532 Q74 524 120 532 T212 532 T304 532 T392 532"
        stroke="#FAFAFA"
        strokeOpacity="0.12"
        strokeWidth="4"
        fill="none"
      />
      <rect
        x="128"
        y="512"
        width="164"
        height="22"
        rx="4"
        fill="url(#poolWater)"
        stroke="#E4E4E7"
        strokeWidth="1.5"
      />
    </svg>
  );
}

// ============================================================================
// QR CODE SVG PARA CHECKOUT PIX
// ============================================================================
function PixQrCodeSVG() {
  const cells = [];
  for (let r = 0; r < 15; r++) {
    for (let c = 0; c < 15; c++) {
      const inFinderTL = r < 5 && c < 5;
      const inFinderTR = r < 5 && c > 9;
      const inFinderBL = r > 9 && c < 5;
      if (inFinderTL || inFinderTR || inFinderBL) continue;
      if ((r * 7 + c * 13 + r * c) % 3 === 0) {
        cells.push(
          <rect
            key={`${r}-${c}`}
            x={12 + c * 10}
            y={12 + r * 10}
            width="8"
            height="8"
            rx="1"
            fill="#09090B"
          />
        );
      }
    }
  }
  const Finder = ({ x, y }) => (
    <g transform={`translate(${x},${y})`}>
      <rect width="48" height="48" rx="4" fill="none" stroke="#09090B" strokeWidth="6" />
      <rect x="14" y="14" width="20" height="20" rx="2" fill="#09090B" />
    </g>
  );
  return (
    <svg
      viewBox="0 0 174 174"
      className="w-44 h-44 bg-white p-2 rounded-lg mx-auto"
      role="img"
      aria-label="QR Code Pix"
    >
      <Finder x={12} y={12} />
      <Finder x={114} y={12} />
      <Finder x={12} y={114} />
      {cells}
    </svg>
  );
}

// ============================================================================
// COMPONENTE PRINCIPAL DA LOJA OSASCO ROLEPLAY
// ============================================================================
export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Filtro e busca do catálogo
  const [catalogTab, setCatalogTab] = useState('todos');
  const [searchQuery, setSearchQuery] = useState('');

  // Residencial Imperium
  const [selectedBandId, setSelectedBandId] = useState('band-high');
  const [selectedFloor, setSelectedFloor] = useState(14);
  const [selectedUnitNum, setSelectedUnitNum] = useState('02');

  // Carrinho, Cupom e Checkout Pix
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponMessage, setCouponMessage] = useState('');
  const [cityId, setCityId] = useState('');
  const [pixModalOpen, setPixModalOpen] = useState(false);
  const [pixConfirmed, setPixConfirmed] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  // FAQ
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  // Personalização de artes
  const [customAssets, setCustomAssets] = useState({});
  const [artModalOpen, setArtModalOpen] = useState(false);
  const [artStatus, setArtStatus] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ASSETS);
      if (saved) {
        setCustomAssets(JSON.parse(saved));
      }
    } catch {
      // fallback silencioso
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const persistAssets = (nextAssets) => {
    setCustomAssets(nextAssets);
    try {
      localStorage.setItem(STORAGE_KEY_ASSETS, JSON.stringify(nextAssets));
      setArtStatus('Artes atualizadas e salvas neste navegador.');
    } catch (err) {
      if (err && err.name === 'QuotaExceededError') {
        setArtStatus('Arquivo muito grande para salvar localmente. A prévia segue ativa nesta sessão.');
      } else {
        setArtStatus('Prévia atualizada nesta sessão.');
      }
    }
  };

  const matchSlotByFilename = (filename) => {
    const lower = filename.toLowerCase();
    if (lower.includes('elite')) return 'vip-elite';
    if (lower.includes('policial') || lower.includes('police')) return 'vip-policial';
    if (lower.includes('ilegal')) return 'vip-ilegal';
    if (lower.includes('osc')) return 'vip-osc';
    if (lower.includes('hero') || lower.includes('banner')) return 'hero';
    if (lower.includes('imperium') || lower.includes('torre')) return 'imperium';
    if (lower.includes('osasco_2') || lower.includes('stacked') || lower.includes('emblem')) {
      return 'emblem';
    }
    if (lower.includes('img_8121') || lower.includes('logo')) return 'logo';
    return null;
  };

  const handleFilesUpload = useCallback(
    (files, forcedSlot = null) => {
      const list = Array.from(files || []);
      if (!list.length) return;
      const next = { ...customAssets };
      let processed = 0;

      list.forEach((file) => {
        const slot = forcedSlot || matchSlotByFilename(file.name);
        if (!slot) {
          processed += 1;
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          next[slot] = reader.result;
          processed += 1;
          if (processed === list.length) {
            persistAssets(next);
          } else {
            setCustomAssets({ ...next });
          }
        };
        reader.readAsDataURL(file);
      });
    },
    [customAssets]
  );

  const resetCustomAssets = () => {
    setCustomAssets({});
    try {
      localStorage.removeItem(STORAGE_KEY_ASSETS);
    } catch {
      // ignora erro
    }
    setArtStatus('Artes padrão restauradas.');
  };

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        if (item.unique) return prev;
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...item, qty: 1 }];
    });
    setCartOpen(true);
  };

  const buyNow = (item) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) return prev;
      return [...prev, { ...item, qty: 1 }];
    });
    setPixConfirmed(false);
    setPixModalOpen(true);
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeItem = (id) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    if (code === 'SINDICO01' || code === 'SINDICO02') {
      setAppliedCoupon(code);
      setCouponMessage(`Código ${code} ativado: Split 80/20 aplicado nas unidades Imperium.`);
    } else if (code === 'OSASCO10') {
      setAppliedCoupon(code);
      setCouponMessage('Cupom OSASCO10 aplicado: 10% de desconto em itens fora do Imperium.');
    } else {
      setAppliedCoupon('');
      setCouponMessage('Código não reconhecido. Use SINDICO01, SINDICO02 ou OSASCO10.');
    }
  };

  const cartSummary = useMemo(() => {
    const apartItems = cart.filter((i) => i.isApartment);
    const otherItems = cart.filter((i) => !i.isApartment);

    const apartSubtotal = apartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
    const otherSubtotal = otherItems.reduce((sum, i) => sum + i.price * i.qty, 0);
    const subtotal = apartSubtotal + otherSubtotal;

    const discount = appliedCoupon === 'OSASCO10' ? otherSubtotal * 0.1 : 0;
    const total = Math.max(0, subtotal - discount);

    const hasSindicoSplit =
      (appliedCoupon === 'SINDICO01' || appliedCoupon === 'SINDICO02') && apartSubtotal > 0;
    const splitCity = hasSindicoSplit ? apartSubtotal * 0.8 : 0;
    const splitSindico = hasSindicoSplit ? apartSubtotal * 0.2 : 0;

    return {
      count: cart.reduce((sum, i) => sum + i.qty, 0),
      subtotal,
      discount,
      total,
      hasSindicoSplit,
      splitCity,
      splitSindico,
    };
  }, [cart, appliedCoupon]);

  const allCatalogItems = useMemo(() => {
    const vips = VIP_PLANS.map((v) => ({
      id: v.id,
      name: v.name,
      category: 'vips',
      price: v.price,
      oldPrice: v.oldPrice,
      description: v.benefits[0],
      isVip: true,
      vipData: v,
    }));
    const imperiumEntry = {
      id: 'imperium-destaque',
      name: 'Residencial Imperium (Apto 1402)',
      category: 'residencial',
      price: 50,
      description: 'Apartamento padrão com varanda ondulada, piscina e vista panorâmica.',
      isApartment: true,
      unique: true,
      artType: 'building',
    };
    return [...vips, ...EXTRA_PRODUCTS, imperiumEntry];
  }, []);

  const filteredCatalog = useMemo(() => {
    return allCatalogItems.filter((item) => {
      const matchTab = catalogTab === 'todos' || item.category === catalogTab;
      const matchSearch = item.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
      return matchTab && matchSearch;
    });
  }, [allCatalogItems, catalogTab, searchQuery]);

  const activeBand = FLOOR_BANDS.find((b) => b.id === selectedBandId) || FLOOR_BANDS[2];
  useEffect(() => {
    if (!activeBand.floors.includes(selectedFloor)) {
      setSelectedFloor(activeBand.floors[0]);
    }
  }, [activeBand, selectedFloor]);

  const unitCode = `${selectedFloor}${selectedUnitNum}`;
  const isOccupied = OCCUPIED_UNITS.has(unitCode);

  const handleCopyPix = () => {
    const key = '00020126580014BR.GOV.BCB.PIX0136osasco-roleplay-loja@exemplo.com.br520400005303986';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(key).catch(() => {});
    }
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2200);
  };

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden bg-[#09090B] text-[#FAFAFA]"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,800&family=Inter:wght@400;500;600&display=swap');
        .font-display { font-family: 'Barlow Condensed', sans-serif; }
        .tabular { font-variant-numeric: tabular-nums; }
        html { scroll-behavior: smooth; }
        @media (prefers-reduced-motion: reduce) {
          html { scroll-behavior: auto; }
        }
      `}</style>

      {/* ====================================================================
          HEADER FIXO COM LOGO ORIGINAL "OSASCO" NO CANTO SUPERIOR ESQUERDO
          ==================================================================== */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 h-20 flex items-center px-5 sm:px-8 lg:px-12 ${
          scrolled
            ? 'bg-[#09090B]/92 backdrop-blur-md border-b border-white/[0.08]'
            : 'bg-transparent border-b border-transparent'
        }`}
        style={{ transition: 'background-color 220ms ease, border-color 220ms ease' }}
      >
        <div className="w-full max-w-7xl mx-auto flex items-center justify-between gap-4">
          <a href="#topo" className="flex items-center shrink-0" aria-label="Início Osasco Roleplay">
            <OsascoWordmarkLogo
              className="h-11 sm:h-12 w-auto"
              uid="hdr"
              customSrc={customAssets.logo}
            />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[#E4E4E7]">
            <a href="#vips" className="hover:text-white">VIPs</a>
            <a href="#catalogo" className="hover:text-white">Catálogo</a>
            <a href="#imperium" className="hover:text-white">Residencial Imperium</a>
            <a href="#duvidas" className="hover:text-white">Dúvidas</a>
            <button
              type="button"
              onClick={() => setArtModalOpen(true)}
              className="text-[#A1A1AA] hover:text-[#FAFAFA] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Personalizar artes</span>
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex items-center gap-2.5 h-10 px-4 rounded-md bg-[#111114] hover:bg-[#1A1A1F] border border-white/[0.12] text-[14px] font-medium text-[#FAFAFA] tabular cursor-pointer"
              aria-label={`Abrir carrinho com ${cartSummary.count} itens`}
            >
              <ShoppingCart className="w-4 h-4 text-[#DC2626]" />
              <span>Carrinho</span>
              <span className="font-semibold">({cartSummary.count})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden h-10 w-10 rounded-md bg-[#111114] border border-white/[0.12] flex items-center justify-center text-[#FAFAFA] cursor-pointer"
              aria-label="Abrir menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Menu mobile */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-0 top-20 z-30 bg-[#09090B]/95 backdrop-blur-md border-b border-white/[0.08] px-6 py-5 md:hidden">
          <div className="flex flex-col gap-4 text-[16px] font-medium">
            <a href="#vips" onClick={() => setMobileMenuOpen(false)}>VIPs</a>
            <a href="#catalogo" onClick={() => setMobileMenuOpen(false)}>Catálogo</a>
            <a href="#imperium" onClick={() => setMobileMenuOpen(false)}>Residencial Imperium</a>
            <a href="#duvidas" onClick={() => setMobileMenuOpen(false)}>Dúvidas</a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setArtModalOpen(true);
              }}
              className="text-left text-[#A1A1AA] hover:text-[#FAFAFA]"
            >
              Personalizar artes
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          HERO ATMOSFÉRICO COM LOGO ORIGINAL "OSASCO" EM DESTAQUE
          ==================================================================== */}
      <section
        id="topo"
        className="relative min-h-[86vh] w-full flex flex-col items-center justify-center px-5 pt-28 pb-16 overflow-hidden"
      >
        {customAssets.hero && (
          <img
            src={customAssets.hero}
            alt="Osasco Roleplay"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
        )}

        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 72% 48% at 50% 82%, rgba(220,38,38,0.24), rgba(9,9,11,0) 72%)',
          }}
        />

        <svg
          viewBox="0 0 1440 220"
          className="absolute bottom-0 left-0 right-0 w-full h-auto pointer-events-none opacity-85"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,220 L0,164 L48,164 L48,128 L96,128 L96,154 L148,154 L148,96 L196,96 L196,142 L260,142 L260,118 L312,118 L312,162 L380,162 L380,82 L442,82 L442,136 L512,136 L512,110 L586,110 L586,158 L660,158 L660,64 L724,64 L724,132 L808,132 L808,104 L880,104 L880,148 L956,148 L956,88 L1028,88 L1028,152 L1110,152 L1110,120 L1182,120 L1182,160 L1254,160 L1254,98 L1328,98 L1328,144 L1440,144 L1440,220 Z"
            fill="#0D0D11"
          />
          <rect x="0" y="212" width="1440" height="8" fill="#09090B" />
        </svg>

        <HeroEmbersCanvas />

        <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center">
          <OsascoWordmarkLogo
            className="w-[280px] sm:w-[400px] md:w-[470px] h-auto mb-5"
            showSheen
            uid="hero"
            customSrc={customAssets.logo}
          />

          <h1
            className="font-display font-extrabold text-[#FAFAFA] tracking-tight leading-[0.98]"
            style={{ fontSize: 'clamp(2.6rem, 6vw, 4.6rem)' }}
          >
            Domine as ruas com o seu estilo
          </h1>

          <p className="mt-4 text-[16px] sm:text-[18px] text-[#A1A1AA] max-w-xl leading-relaxed">
            Planos VIP, veículos urbanos e residências com entrega automática via Pix em Osasco Roleplay.
          </p>

          <a
            href="#vips"
            className="mt-8 inline-flex items-center justify-center h-12 px-8 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] text-[15px] font-semibold text-[#FAFAFA]"
            style={{ transition: 'background-color 180ms ease' }}
          >
            Explorar planos VIP
          </a>
        </div>
      </section>

      {/* ====================================================================
          SEÇÃO 1: PLANOS VIP (4 COLUNAS 4:5 COM CAIXA 3D SPRAY + LOGO ORIGINAL)
          ==================================================================== */}
      <section id="vips" className="w-full px-5 sm:px-8 lg:px-12 py-20 border-t border-white/[0.08]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <h2 className="font-display font-bold text-[24px] sm:text-[32px] tracking-tight text-[#FAFAFA]">
              Planos VIP
            </h2>
            <p className="text-[14px] text-[#A1A1AA]">
              Entrega automática no seu ID após confirmação do Pix.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {VIP_PLANS.map((plan) => (
              <article
                key={plan.id}
                className="flex flex-col rounded-xl bg-[#111114] border border-white/[0.08] p-4"
              >
                <VipBoxCover
                  plan={plan}
                  customSrc={customAssets[plan.id]}
                  customLogoSrc={customAssets.logo}
                />

                <div className="pt-5 flex flex-col flex-1">
                  <h3 className="font-display font-bold text-[24px] text-[#FAFAFA] leading-tight">
                    {plan.name}
                  </h3>

                  <div className="mt-2 flex items-baseline gap-2.5 tabular">
                    <span className="text-[22px] font-semibold text-[#FAFAFA]">
                      {formatBRL(plan.price)}
                    </span>
                    <span className="text-[14px] text-[#A1A1AA] line-through">
                      {formatBRL(plan.oldPrice)}
                    </span>
                  </div>
                  <p className="text-[14px] text-[#A1A1AA] mt-0.5">{plan.shortDelivery}</p>

                  <ul className="mt-4 space-y-2 text-[14px] text-[#D4D4D8] flex-1">
                    {plan.benefits.map((b, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        buyNow({
                          id: plan.id,
                          name: plan.name,
                          price: plan.price,
                          category: 'VIP',
                        })
                      }
                      className="w-full h-11 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] text-[#FAFAFA] text-[14px] font-semibold cursor-pointer"
                    >
                      Comprar agora
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          id: plan.id,
                          name: plan.name,
                          price: plan.price,
                          category: 'VIP',
                        })
                      }
                      className="w-full h-10 rounded-md bg-[#FAFAFA] hover:bg-[#E4E4E7] text-[#09090B] text-[14px] font-semibold cursor-pointer"
                    >
                      Adicionar ao carrinho
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          SEÇÃO 2: CATÁLOGO COMPLETO (ABAS + BUSCA)
          ==================================================================== */}
      <section id="catalogo" className="w-full px-5 sm:px-8 lg:px-12 py-20 border-t border-white/[0.08]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10">
            <h2 className="font-display font-bold text-[24px] sm:text-[32px] tracking-tight text-[#FAFAFA]">
              Catálogo completo
            </h2>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div
                role="tablist"
                aria-label="Filtrar produtos"
                className="inline-flex flex-wrap items-center p-1 rounded-lg bg-[#111114] border border-white/[0.08]"
              >
                {[
                  { id: 'todos', label: 'Todos' },
                  { id: 'vips', label: 'VIPs' },
                  { id: 'veiculos', label: 'Veículos' },
                  { id: 'extras', label: 'Extras' },
                  { id: 'combos', label: 'Combos' },
                  { id: 'residencial', label: 'Residencial' },
                ].map((tab) => {
                  const active = catalogTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setCatalogTab(tab.id)}
                      className={`px-3 py-1.5 rounded-md text-[14px] font-medium cursor-pointer ${
                        active
                          ? 'bg-[#DC2626] text-[#FAFAFA]'
                          : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar produto..."
                  className="w-full sm:w-52 h-10 pl-9 pr-3 rounded-md bg-[#111114] border border-white/[0.08] text-[14px] text-[#FAFAFA] placeholder-[#71717A] focus:outline-none focus:border-[#DC2626]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCatalog.map((item) => (
              <div
                key={item.id}
                className="flex flex-col rounded-xl bg-[#111114] border border-white/[0.08] p-5"
              >
                {item.isVip ? (
                  <div className="w-full aspect-[16/10] rounded-md overflow-hidden bg-[#09090B] flex items-center justify-center border border-white/[0.06]">
                    <div className="w-32">
                      <VipBoxCover
                        plan={item.vipData}
                        customSrc={customAssets[item.id]}
                        customLogoSrc={customAssets.logo}
                      />
                    </div>
                  </div>
                ) : item.artType === 'building' ? (
                  <div className="w-full aspect-[16/10] rounded-md overflow-hidden bg-[#141418] border border-white/[0.06] flex items-center justify-center">
                    <Building2 className="w-14 h-14 text-[#DC2626]" strokeWidth={1.5} />
                  </div>
                ) : (
                  <ExtraProductArt type={item.artType} />
                )}

                <div className="pt-4 flex flex-col flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[16px] font-semibold text-[#FAFAFA]">{item.name}</h3>
                    <span className="text-[16px] font-semibold text-[#FAFAFA] tabular shrink-0">
                      {formatBRL(item.price)}
                    </span>
                  </div>
                  <p className="mt-2 text-[14px] text-[#A1A1AA] leading-relaxed flex-1">
                    {item.description}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        category: item.category === 'vips' ? 'VIP' : 'Catálogo',
                        isApartment: item.isApartment,
                        unique: item.unique,
                      })
                    }
                    className="mt-5 w-full h-10 rounded-md border border-white/[0.14] hover:border-[#DC2626] hover:bg-[#DC2626]/10 text-[14px] font-medium text-[#FAFAFA] cursor-pointer"
                  >
                    Adicionar ao carrinho
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          SEÇÃO 3: RESIDENCIAL IMPERIUM (TORRE 22 ANDARES INTERATIVA)
          ==================================================================== */}
      <section id="imperium" className="w-full px-5 sm:px-8 lg:px-12 py-20 border-t border-white/[0.08]">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-display font-bold text-[24px] sm:text-[32px] tracking-tight text-[#FAFAFA] mb-10">
            Residencial Imperium
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              {customAssets.imperium ? (
                <img
                  src={customAssets.imperium}
                  alt="Residencial Imperium"
                  className="w-full max-w-[420px] mx-auto rounded-xl border border-white/[0.08] object-cover"
                />
              ) : (
                <ImperiumTowerSVG
                  selectedBandId={selectedBandId}
                  onSelectBand={setSelectedBandId}
                />
              )}
              <p className="mt-3 text-center text-[14px] text-[#A1A1AA]">
                Clique em uma faixa da torre para selecionar o andar desejado.
              </p>
            </div>

            <div className="lg:col-span-7 bg-[#111114] border border-white/[0.08] rounded-xl p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <Building2 className="w-5 h-5 text-[#DC2626]" />
                <h3 className="text-[18px] font-semibold text-[#FAFAFA]">
                  Escolha sua unidade
                </h3>
              </div>

              <div
                role="tablist"
                aria-label="Faixas de andar"
                className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6"
              >
                {FLOOR_BANDS.map((band) => {
                  const active = band.id === selectedBandId;
                  return (
                    <button
                      key={band.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedBandId(band.id)}
                      className={`px-3 py-2.5 rounded-md text-[14px] font-medium border cursor-pointer ${
                        active
                          ? 'bg-[#DC2626] border-[#DC2626] text-[#FAFAFA]'
                          : 'bg-[#09090B] border-white/[0.08] text-[#A1A1AA] hover:text-[#FAFAFA]'
                      }`}
                    >
                      {band.label}
                    </button>
                  );
                })}
              </div>

              <div className="mb-6">
                <p className="text-[14px] text-[#A1A1AA] mb-2.5">
                  Andar selecionado: {selectedFloor}º
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeBand.floors.map((floor) => (
                    <button
                      key={floor}
                      type="button"
                      onClick={() => setSelectedFloor(floor)}
                      className={`h-9 min-w-[46px] px-2.5 rounded-md text-[14px] font-medium tabular border cursor-pointer ${
                        selectedFloor === floor
                          ? 'bg-[#FAFAFA] text-[#09090B] border-[#FAFAFA]'
                          : 'bg-[#09090B] text-[#E4E4E7] border-white/[0.08] hover:border-white/25'
                      }`}
                    >
                      {floor}º
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-8">
                <p className="text-[14px] text-[#A1A1AA] mb-2.5">Unidade do andar</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {['01', '02', '03', '04'].map((suffix) => {
                    const code = `${selectedFloor}${suffix}`;
                    const occ = OCCUPIED_UNITS.has(code);
                    const active = selectedUnitNum === suffix;
                    return (
                      <button
                        key={suffix}
                        type="button"
                        onClick={() => setSelectedUnitNum(suffix)}
                        className={`p-3 rounded-md border text-left cursor-pointer ${
                          active
                            ? 'border-[#DC2626] bg-[#DC2626]/10'
                            : 'border-white/[0.08] bg-[#09090B] hover:border-white/25'
                        }`}
                      >
                        <div className="text-[15px] font-semibold text-[#FAFAFA] tabular">
                          Apto {code}
                        </div>
                        <div
                          className={`text-[13px] mt-0.5 ${
                            occ ? 'text-[#EF4444]' : 'text-[#A1A1AA]'
                          }`}
                        >
                          {occ ? 'Ocupado' : 'Disponível'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-[16px] font-semibold text-[#FAFAFA] tabular">
                    Apto {unitCode}, {activeBand.type}
                  </p>
                  <p className="text-[14px] text-[#A1A1AA] mt-0.5">
                    Vista: {activeBand.view}. Preço:{' '}
                    <span className="text-[#FAFAFA] font-semibold tabular">
                      {formatBRL(activeBand.price)}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isOccupied}
                  onClick={() =>
                    addToCart({
                      id: `imperium-${unitCode}`,
                      name: `Residencial Imperium: Apto ${unitCode}`,
                      price: activeBand.price,
                      category: 'Residência',
                      isApartment: true,
                      unique: true,
                    })
                  }
                  className={`h-11 px-6 rounded-md text-[14px] font-semibold shrink-0 ${
                    isOccupied
                      ? 'bg-[#27272A] text-[#71717A] cursor-not-allowed'
                      : 'bg-[#DC2626] hover:bg-[#B91C1C] text-[#FAFAFA] cursor-pointer'
                  }`}
                >
                  {isOccupied ? 'Unidade indisponível' : 'Reservar unidade'}
                </button>
              </div>

              <p className="mt-4 text-[14px] text-[#A1A1AA]">
                Código de síndico disponível no carrinho:{' '}
                <span className="text-[#FAFAFA]">SINDICO01</span> ou{' '}
                <span className="text-[#FAFAFA]">SINDICO02</span> (Split 80/20: R$ 40,00 cidade + R$ 10,00 síndico).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SEÇÃO 4: DÚVIDAS FREQUENTES
          ==================================================================== */}
      <section id="duvidas" className="w-full px-5 sm:px-8 lg:px-12 py-20 border-t border-white/[0.08]">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-display font-bold text-[24px] sm:text-[32px] tracking-tight text-[#FAFAFA] mb-8">
            Dúvidas frequentes
          </h2>

          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={idx} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span className="text-[16px] font-medium text-[#FAFAFA]">{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#A1A1AA] shrink-0 ${isOpen ? 'rotate-180' : ''}`}
                      style={{ transition: 'transform 180ms ease' }}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-[15px] text-[#A1A1AA] leading-relaxed">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ====================================================================
          FOOTER COM LOGO ORIGINAL "OSASCO"
          ==================================================================== */}
      <footer className="w-full px-5 sm:px-8 lg:px-12 py-12 border-t border-white/[0.08] bg-[#09090B]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex items-center gap-4">
            <OsascoWordmarkLogo
              className="h-11 w-auto shrink-0"
              uid="ftr"
              customSrc={customAssets.logo}
            />
            <div>
              <p className="text-[15px] font-semibold text-[#FAFAFA]">Osasco Roleplay</p>
              <p className="text-[14px] text-[#A1A1AA]">
                Loja oficial de benefícios e residências.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-[14px] text-[#A1A1AA]">
            <a href="#vips" className="hover:text-[#FAFAFA]">Planos VIP</a>
            <a href="#catalogo" className="hover:text-[#FAFAFA]">Catálogo</a>
            <a href="#imperium" className="hover:text-[#FAFAFA]">Residencial Imperium</a>
            <button
              type="button"
              onClick={() => setArtModalOpen(true)}
              className="hover:text-[#FAFAFA] underline underline-offset-4 cursor-pointer"
            >
              Personalizar artes
            </button>
          </div>
        </div>
      </footer>

      {/* ====================================================================
          DRAWER DO CARRINHO + SPLIT 80/20
          ==================================================================== */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setCartOpen(false)}
          />
          <aside className="relative w-full max-w-md bg-[#111114] border-l border-white/[0.08] h-full flex flex-col">
            <div className="h-16 px-6 flex items-center justify-between border-b border-white/[0.08]">
              <h2 className="text-[18px] font-semibold text-[#FAFAFA]">
                Seu carrinho ({cartSummary.count})
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="p-2 text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
                aria-label="Fechar carrinho"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {cart.length === 0 ? (
                <p className="text-[15px] text-[#A1A1AA] py-10 text-center">
                  Seu carrinho está vazio no momento.
                </p>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-4 pb-4 border-b border-white/[0.08]"
                  >
                    <div>
                      <p className="text-[15px] font-medium text-[#FAFAFA]">{item.name}</p>
                      <p className="text-[14px] text-[#A1A1AA] tabular mt-0.5">
                        {formatBRL(item.price)}
                      </p>
                      {!item.unique && (
                        <div className="mt-2 inline-flex items-center gap-2 border border-white/[0.12] rounded-md">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -1)}
                            className="p-1.5 text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
                            aria-label="Diminuir quantidade"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-[14px] font-medium tabular w-5 text-center">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            className="p-1.5 text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
                            aria-label="Aumentar quantidade"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="p-1.5 text-[#A1A1AA] hover:text-[#EF4444] cursor-pointer"
                      aria-label={`Remover ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}

              <div className="pt-2">
                <label className="block text-[14px] text-[#A1A1AA] mb-1.5">
                  Cupom ou código do síndico
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Ex: SINDICO01 ou OSASCO10"
                    className="flex-1 h-10 px-3 rounded-md bg-[#09090B] border border-white/[0.12] text-[14px] text-[#FAFAFA] placeholder-[#71717A] focus:outline-none focus:border-[#DC2626]"
                  />
                  <button
                    type="button"
                    onClick={applyCoupon}
                    className="h-10 px-4 rounded-md bg-[#27272A] hover:bg-[#3F3F46] text-[14px] font-medium text-[#FAFAFA] cursor-pointer"
                  >
                    Aplicar
                  </button>
                </div>
                {couponMessage && (
                  <p className="mt-2 text-[13px] text-[#E4E4E7]">{couponMessage}</p>
                )}
              </div>

              <div>
                <label className="block text-[14px] text-[#A1A1AA] mb-1.5">
                  Seu ID na cidade
                </label>
                <input
                  type="text"
                  value={cityId}
                  onChange={(e) => setCityId(e.target.value)}
                  placeholder="Ex: #1042"
                  className="w-full h-10 px-3 rounded-md bg-[#09090B] border border-white/[0.12] text-[14px] text-[#FAFAFA] placeholder-[#71717A] focus:outline-none focus:border-[#DC2626]"
                />
              </div>
            </div>

            <div className="p-6 border-t border-white/[0.08] space-y-2.5 bg-[#0D0D10]">
              <div className="flex justify-between text-[14px] text-[#A1A1AA] tabular">
                <span>Subtotal</span>
                <span>{formatBRL(cartSummary.subtotal)}</span>
              </div>
              {cartSummary.discount > 0 && (
                <div className="flex justify-between text-[14px] text-[#22C55E] tabular">
                  <span>Desconto (OSASCO10)</span>
                  <span>-{formatBRL(cartSummary.discount)}</span>
                </div>
              )}
              {cartSummary.hasSindicoSplit && (
                <div className="py-2.5 px-3 rounded-md bg-[#111114] border border-white/[0.08] text-[13px] space-y-1 tabular">
                  <div className="font-medium text-[#FAFAFA]">
                    Split 80/20 ativo ({appliedCoupon})
                  </div>
                  <div className="flex justify-between text-[#A1A1AA]">
                    <span>Cidade (80%)</span>
                    <span>{formatBRL(cartSummary.splitCity)}</span>
                  </div>
                  <div className="flex justify-between text-[#A1A1AA]">
                    <span>Síndico (20%)</span>
                    <span>{formatBRL(cartSummary.splitSindico)}</span>
                  </div>
                </div>
              )}
              <div className="flex justify-between text-[18px] font-semibold text-[#FAFAFA] pt-2 border-t border-white/[0.08] tabular">
                <span>Total</span>
                <span>{formatBRL(cartSummary.total)}</span>
              </div>

              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => {
                  setPixConfirmed(false);
                  setPixModalOpen(true);
                }}
                className={`mt-3 w-full h-11 rounded-md text-[14px] font-semibold ${
                  cart.length === 0
                    ? 'bg-[#27272A] text-[#71717A] cursor-not-allowed'
                    : 'bg-[#DC2626] hover:bg-[#B91C1C] text-[#FAFAFA] cursor-pointer'
                }`}
              >
                Finalizar com Pix
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ====================================================================
          MODAL CHECKOUT PIX
          ==================================================================== */}
      {pixModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setPixModalOpen(false)}
          />
          <div className="relative w-full max-w-md rounded-xl bg-[#111114] border border-white/[0.12] p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[20px] font-semibold text-[#FAFAFA]">Pagamento via Pix</h3>
              <button
                type="button"
                onClick={() => setPixModalOpen(false)}
                className="p-1.5 text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
                aria-label="Fechar pagamento"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!pixConfirmed ? (
              <div className="space-y-4 text-center">
                <p className="text-[14px] text-[#A1A1AA]">
                  Pedido para o ID{' '}
                  <span className="text-[#FAFAFA] font-medium">{cityId || '#1042'}</span>. Total:{' '}
                  <span className="text-[#FAFAFA] font-semibold tabular">
                    {formatBRL(cartSummary.total)}
                  </span>
                </p>

                <PixQrCodeSVG />

                <button
                  type="button"
                  onClick={handleCopyPix}
                  className="w-full h-10 rounded-md border border-white/[0.14] hover:border-white/30 bg-[#09090B] text-[14px] font-medium text-[#FAFAFA] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copiedKey ? (
                    <Check className="w-4 h-4 text-[#22C55E]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>{copiedKey ? 'Chave Pix copiada' : 'Copiar código Pix'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPixConfirmed(true);
                    setCart([]);
                  }}
                  className="w-full h-11 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] text-[14px] font-semibold text-[#FAFAFA] cursor-pointer"
                >
                  Simular confirmação de pagamento
                </button>
              </div>
            ) : (
              <div className="py-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#22C55E]/15 text-[#22C55E] flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="text-[18px] font-semibold text-[#FAFAFA]">Pagamento confirmado</h4>
                <p className="text-[14px] text-[#A1A1AA]">
                  Seus itens foram enviados automaticamente para o ID {cityId || '#1042'} em Osasco Roleplay.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setPixModalOpen(false);
                    setCartOpen(false);
                  }}
                  className="mt-4 h-10 px-6 rounded-md bg-[#FAFAFA] text-[#09090B] text-[14px] font-semibold cursor-pointer"
                >
                  Voltar para a loja
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL PERSONALIZAR ARTES (LOGO ORIGINAL, EMBLEMA OSA/SCO E 4 CAPAS VIP)
          ==================================================================== */}
      {artModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setArtModalOpen(false)}
          />
          <div className="relative w-full max-w-lg rounded-xl bg-[#111114] border border-white/[0.12] p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[20px] font-semibold text-[#FAFAFA]">Personalizar artes</h3>
              <button
                type="button"
                onClick={() => setArtModalOpen(false)}
                className="p-1.5 text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
                aria-label="Fechar personalizador"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-[14px] text-[#A1A1AA] mb-4">
              Envie suas imagens originais (como <span className="text-[#FAFAFA]">IMG_8121_2.png</span>,{' '}
              <span className="text-[#FAFAFA]">Osasco_2.jpg</span> ou as 4 capas VIP) para trocar instantaneamente na prévia.
            </p>

            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFilesUpload(e.dataTransfer.files);
              }}
              className="flex flex-col items-center justify-center gap-2 p-6 rounded-lg border border-dashed border-white/20 bg-[#09090B] hover:border-[#DC2626] cursor-pointer mb-5"
            >
              <Upload className="w-6 h-6 text-[#DC2626]" />
              <span className="text-[14px] text-[#FAFAFA] font-medium">
                Solte arquivos aqui ou clique para selecionar
              </span>
              <span className="text-[13px] text-[#A1A1AA]">
                Suporta PNG, JPG, WebP, GIF, MP4 e WebM
              </span>
              <input
                type="file"
                multiple
                accept="image/*,video/mp4,video/webm"
                onChange={(e) => handleFilesUpload(e.target.files)}
                className="hidden"
              />
            </label>

            <div className="space-y-2.5 mb-5">
              {[
                { id: 'logo', label: 'Logo principal horizontal (IMG_8121_2.png)' },
                { id: 'emblem', label: 'Emblema empilhado OSA/SCO (Osasco_2.jpg)' },
                { id: 'hero', label: 'Fundo / Banner do Hero' },
                ...VIP_PLANS.map((p) => ({ id: p.id, label: `Capa ${p.name}` })),
              ].map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between gap-3 py-2 border-b border-white/[0.08]"
                >
                  <span className="text-[14px] text-[#FAFAFA]">{slot.label}</span>
                  <label className="text-[13px] font-medium text-[#FAFAFA] bg-[#27272A] hover:bg-[#3F3F46] px-3 py-1.5 rounded-md cursor-pointer shrink-0">
                    Trocar
                    <input
                      type="file"
                      accept="image/*,video/mp4,video/webm"
                      onChange={(e) => handleFilesUpload(e.target.files, slot.id)}
                      className="hidden"
                    />
                  </label>
                </div>
              ))}
            </div>

            {artStatus && (
              <p className="text-[13px] text-[#E4E4E7] mb-4">{artStatus}</p>
            )}

            <button
              type="button"
              onClick={resetCustomAssets}
              className="w-full h-10 rounded-md border border-white/[0.14] hover:border-white/30 text-[14px] font-medium text-[#FAFAFA] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restaurar artes padrão</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}