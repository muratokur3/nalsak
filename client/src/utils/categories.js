export const MARKET_CATEGORIES = [
  { id: 'manav', label: 'Manav', icon: 'bi-flower1', color: '#16a34a', bg: 'rgba(22, 163, 74, 0.12)' },
  { id: 'mandira', label: 'Mandıra', icon: 'bi-cup-straw', color: '#d97706', bg: 'rgba(217, 119, 6, 0.12)' },
  { id: 'kurugida', label: 'Kuru Gıda', icon: 'bi-box-seam', color: '#ea580c', bg: 'rgba(234, 88, 12, 0.12)' },
  { id: 'hijyen', label: 'Hijyen', icon: 'bi-droplet', color: '#0284c7', bg: 'rgba(2, 132, 199, 0.12)' },
  { id: 'diger', label: 'Diğer', icon: 'bi-bag', color: '#64748b', bg: 'rgba(100, 116, 139, 0.12)' },
];

export const TASK_CATEGORY = {
  id: 'isler',
  label: 'Yapılacaklar',
  icon: 'bi-check2-square',
  color: '#7c3aed',
  bg: 'rgba(124, 58, 237, 0.12)',
};

export const ALL_CATEGORIES = [...MARKET_CATEGORIES, TASK_CATEGORY];

export const DEFAULT_MARKET_ORDER = MARKET_CATEGORIES.map((c) => c.id);

export function getCategoryById(id) {
  return ALL_CATEGORIES.find((c) => c.id === id) || ALL_CATEGORIES[4];
}

export function normalizeText(text) {
  return String(text || '')
    .trim()
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/\s+/g, ' ');
}

export function makeProductDocId(uid, normalizedKey) {
  const safeKey = normalizedKey.replace(/[^a-z0-9]+/g, '_').slice(0, 80) || 'item';
  return `${uid}_${safeKey}`;
}

const KEYWORD_RULES = [
  {
    category: 'isler',
    type: 'task',
    keywords: [
      'fatura', 'elektrik', 'su faturasi', 'dogalgaz', 'internet', 'aidat', 'kira',
      'kargo', 'gonder', 'teslim', 'iade', 'ptt', 'banka', 'havale', 'eft', 'odeme', 'ode',
      'eczane', 'ilac', 'recete', 'doktor', 'randevu', 'hastane', 'disci',
      'tamir', 'terzi', 'kuru temizleme', 'berber', 'kuafor', 'noter', 'vergi',
      'araba', 'benzin', 'otopark', 'lastik', 'muayene', 'ara ', 'mail', 'sor', 'aldir',
      'yapilacak', 'hatirlat', 'temizle', 'yika', 'kontrol et',
    ],
  },
  {
    category: 'manav',
    type: 'market',
    keywords: [
      'domates', 'salatalik', 'biber', 'patlican', 'kabak', 'patates', 'sogan', 'sarimsak',
      'havuc', 'marul', 'roka', 'maydanoz', 'dereotu', 'nane', 'ispanak', 'lahana',
      'brokoli', 'karnabahar', 'pirasa', 'kereviz', 'turp', 'mantar', 'limon', 'fasulye',
      'bezelye', 'bamya', 'enginar', 'semizotu', 'pazi', 'kivircik', 'yesillik', 'salata',
      'elma', 'armut', 'muz', 'portakal', 'mandalina', 'cilek', 'kiraz', 'visne', 'uzum',
      'karpuz', 'kavun', 'seftali', 'kayisi', 'erik', 'nar', 'kivi', 'avokado', 'incir',
      'ayva', 'greyfurt', 'ananas', 'mango', 'bogurtlen', 'ahududu', 'yaban mersini',
      'misir', 'taze', 'meyve', 'sebze',
    ],
  },
  {
    category: 'mandira',
    type: 'market',
    keywords: [
      'sut', 'yogurt', 'ayran', 'kefir', 'peynir', 'kasar', 'beyaz peynir', 'lor',
      'labne', 'tulum', 'hellim', 'suzme', 'tereyagi', 'kaymak', 'krema', 'yumurta',
      'zeytin', 'sucuk', 'salam', 'sosis', 'pastirma', 'kavurma', 'jambon',
      'et', 'kiyma', 'kusbasi', 'tavuk', 'hindi', 'balik', 'somon', 'hamsi', 'bonfile',
      'kofte', 'bal', 'recel', 'tahin', 'pekmez', 'helva', 'fistik ezmesi', 'nutella',
      'margarin', 'dondurma', 'puding',
    ],
  },
  {
    category: 'kurugida',
    type: 'market',
    keywords: [
      'ekmek', 'simit', 'pide', 'lavas', 'tost', 'yufka', 'makarna', 'eriste', 'sehriye',
      'pirinc', 'bulgur', 'mercimek', 'nohut', 'kuru fasulye', 'barbunya', 'un', 'irmik',
      'nisasta', 'kabartma', 'vanilya', 'maya', 'seker', 'tuz', 'karabiber', 'pul biber',
      'kimyon', 'kekik', 'baharat', 'salca', 'zeytinyagi', 'aycicek yagi', 'sivi yag',
      'sirke', 'nar eksisi', 'ketcap', 'mayonez', 'hardal', 'sos', 'ton baligi', 'konserve',
      'tursu', 'cay', 'kahve', 'turk kahvesi', 'nescafe', 'filtre kahve', 'su', 'maden suyu',
      'soda', 'kola', 'meyve suyu', 'icecek', 'biskuvi', 'kraker', 'cikolata', 'gofret',
      'cips', 'kuruyemis', 'findik', 'ceviz', 'badem', 'fistik', 'cekirdek', 'yulaf',
      'gevrek', 'cornflakes', 'corba', 'hazir',
    ],
  },
  {
    category: 'hijyen',
    type: 'market',
    keywords: [
      'deterjan', 'yumusatici', 'camasir', 'bulasik', 'tablet', 'parlatici', 'camasir suyu',
      'yuzey temizleyici', 'cif', 'porcoz', 'kirec', 'temizlik', 'cop poseti', 'cop torbasi',
      'sunger', 'bez', 'eldiven', 'strec', 'folyo', 'pisirme kagidi', 'yagli kagit',
      'tuvalet kagidi', 'kagit havlu', 'pecete', 'islak mendil', 'mendil',
      'sabun', 'sivi sabun', 'sampuan', 'sac kremi', 'dus jeli', 'dis macunu', 'dis fircasi',
      'deodorant', 'parfum', 'kolonya', 'krem', 'losyon', 'pamuk', 'kulak cubugu',
      'tiras', 'jilet', 'ped', 'bebek bezi', 'bakim', 'hijyen',
    ],
  },
];

function matchesKeyword(normalized, words, keyword) {
  const cleanKw = keyword.trim();
  if (!cleanKw) return false;

  if (cleanKw.includes(' ')) {
    return ` ${normalized} `.includes(` ${cleanKw}`);
  }

  if (cleanKw.length <= 3) {
    return words.includes(cleanKw);
  }

  return words.some((w) => w === cleanKw || w.startsWith(cleanKw));
}

export function detectCategoryAndType(text, existingProduct = null) {
  if (existingProduct?.category) {
    return {
      category: existingProduct.category,
      type: existingProduct.category === 'isler' ? 'task' : 'market',
    };
  }

  const normalized = normalizeText(text);
  const words = normalized.split(/[^a-z0-9]+/).filter(Boolean);

  for (const rule of KEYWORD_RULES) {
    for (const kw of rule.keywords) {
      if (matchesKeyword(normalized, words, kw)) {
        return { category: rule.category, type: rule.type };
      }
    }
  }

  return { category: 'diger', type: 'market' };
}

export const STARTER_SUGGESTIONS = [
  { name: 'Ekmek', category: 'kurugida' },
  { name: 'Süt', category: 'mandira' },
  { name: 'Yumurta', category: 'mandira' },
  { name: 'Domates', category: 'manav' },
  { name: 'Salatalık', category: 'manav' },
  { name: 'Yoğurt', category: 'mandira' },
  { name: 'Beyaz Peynir', category: 'mandira' },
  { name: 'Patates', category: 'manav' },
  { name: 'Soğan', category: 'manav' },
  { name: 'Muz', category: 'manav' },
  { name: 'Elma', category: 'manav' },
  { name: 'Limon', category: 'manav' },
  { name: 'Makarna', category: 'kurugida' },
  { name: 'Pirinç', category: 'kurugida' },
  { name: 'Zeytinyağı', category: 'kurugida' },
  { name: 'Çay', category: 'kurugida' },
  { name: 'Tuvalet Kağıdı', category: 'hijyen' },
  { name: 'Kağıt Havlu', category: 'hijyen' },
  { name: 'Bulaşık Deterjanı', category: 'hijyen' },
  { name: 'Çöp Poşeti', category: 'hijyen' },
];
