import { normalizeText } from './categories.js';

export const BUILTIN_CATALOG = [
  // MANAV
  { name: 'Domates', category: 'manav', aliases: ['domate', 'domat', 'domatesler'] },
  { name: 'Çeri Domates', category: 'manav', aliases: ['ceri', 'cherry domates'] },
  { name: 'Salatalık', category: 'manav', aliases: ['hiyar', 'salata'] },
  { name: 'Biber', category: 'manav' },
  { name: 'Sivri Biber', category: 'manav' },
  { name: 'Çarliston Biber', category: 'manav', aliases: ['carliston'] },
  { name: 'Kapya Biber', category: 'manav', aliases: ['kirmizi biber', 'kapya'] },
  { name: 'Dolmalık Biber', category: 'manav' },
  { name: 'Patlıcan', category: 'manav' },
  { name: 'Kabak', category: 'manav' },
  { name: 'Balkabağı', category: 'manav', aliases: ['bal kabagi'] },
  { name: 'Patates', category: 'manav', aliases: ['patatez', 'patetes'] },
  { name: 'Soğan', category: 'manav', aliases: ['kuru sogan'] },
  { name: 'Taze Soğan', category: 'manav', aliases: ['yesil sogan'] },
  { name: 'Sarımsak', category: 'manav', aliases: ['sarmisak'] },
  { name: 'Havuç', category: 'manav' },
  { name: 'Marul', category: 'manav' },
  { name: 'Kıvırcık', category: 'manav', aliases: ['kivircik marul'] },
  { name: 'Roka', category: 'manav' },
  { name: 'Maydanoz', category: 'manav', aliases: ['maydonoz', 'maydanos'] },
  { name: 'Dereotu', category: 'manav', aliases: ['dere otu'] },
  { name: 'Taze Nane', category: 'manav' },
  { name: 'Ispanak', category: 'manav' },
  { name: 'Pazı', category: 'manav' },
  { name: 'Semizotu', category: 'manav', aliases: ['semiz otu'] },
  { name: 'Lahana', category: 'manav', aliases: ['beyaz lahana'] },
  { name: 'Kırmızı Lahana', category: 'manav', aliases: ['mor lahana'] },
  { name: 'Brokoli', category: 'manav' },
  { name: 'Karnabahar', category: 'manav', aliases: ['karnibahar'] },
  { name: 'Pırasa', category: 'manav' },
  { name: 'Kereviz', category: 'manav' },
  { name: 'Turp', category: 'manav' },
  { name: 'Mantar', category: 'manav', aliases: ['kultur mantari'] },
  { name: 'Limon', category: 'manav' },
  { name: 'Taze Fasulye', category: 'manav' },
  { name: 'Bezelye', category: 'manav' },
  { name: 'Bamya', category: 'manav' },
  { name: 'Enginar', category: 'manav' },
  { name: 'Mısır', category: 'manav', aliases: ['sut misir'] },
  { name: 'Zencefil', category: 'manav' },
  { name: 'Elma', category: 'manav' },
  { name: 'Armut', category: 'manav' },
  { name: 'Muz', category: 'manav' },
  { name: 'Portakal', category: 'manav' },
  { name: 'Mandalina', category: 'manav', aliases: ['mandalin'] },
  { name: 'Çilek', category: 'manav' },
  { name: 'Kiraz', category: 'manav' },
  { name: 'Vişne', category: 'manav' },
  { name: 'Üzüm', category: 'manav' },
  { name: 'Karpuz', category: 'manav' },
  { name: 'Kavun', category: 'manav' },
  { name: 'Şeftali', category: 'manav' },
  { name: 'Kayısı', category: 'manav' },
  { name: 'Erik', category: 'manav' },
  { name: 'Nar', category: 'manav' },
  { name: 'Kivi', category: 'manav' },
  { name: 'Avokado', category: 'manav', aliases: ['avakado'] },
  { name: 'İncir', category: 'manav' },
  { name: 'Ayva', category: 'manav' },
  { name: 'Greyfurt', category: 'manav' },
  { name: 'Ananas', category: 'manav' },

  // MANDIRA (Süt, Kahvaltılık, Et & Tavuk)
  { name: 'Süt', category: 'mandira' },
  { name: 'Yarım Yağlı Süt', category: 'mandira' },
  { name: 'Laktozsuz Süt', category: 'mandira' },
  { name: 'Yoğurt', category: 'mandira', aliases: ['yogut', 'yoghurt'] },
  { name: 'Süzme Yoğurt', category: 'mandira' },
  { name: 'Ayran', category: 'mandira' },
  { name: 'Kefir', category: 'mandira' },
  { name: 'Peynir', category: 'mandira' },
  { name: 'Beyaz Peynir', category: 'mandira' },
  { name: 'Kaşar Peyniri', category: 'mandira', aliases: ['kasar', 'kasar peynir'] },
  { name: 'Tulum Peyniri', category: 'mandira', aliases: ['tulum'] },
  { name: 'Lor Peyniri', category: 'mandira', aliases: ['lor'] },
  { name: 'Labne', category: 'mandira', aliases: ['labne peynir'] },
  { name: 'Krem Peynir', category: 'mandira' },
  { name: 'Hellim Peyniri', category: 'mandira', aliases: ['hellim'] },
  { name: 'Çeçil Peyniri', category: 'mandira', aliases: ['cecil'] },
  { name: 'Tereyağı', category: 'mandira', aliases: ['tereyag'] },
  { name: 'Margarin', category: 'mandira' },
  { name: 'Kaymak', category: 'mandira' },
  { name: 'Krema', category: 'mandira', aliases: ['sivi krema'] },
  { name: 'Yumurta', category: 'mandira' },
  { name: 'Zeytin', category: 'mandira' },
  { name: 'Siyah Zeytin', category: 'mandira' },
  { name: 'Yeşil Zeytin', category: 'mandira' },
  { name: 'Sucuk', category: 'mandira' },
  { name: 'Salam', category: 'mandira' },
  { name: 'Sosis', category: 'mandira' },
  { name: 'Pastırma', category: 'mandira' },
  { name: 'Kavurma', category: 'mandira' },
  { name: 'Kıyma', category: 'mandira', aliases: ['dana kiyma'] },
  { name: 'Kuşbaşı Et', category: 'mandira', aliases: ['kusbasi', 'et'] },
  { name: 'Köfte', category: 'mandira' },
  { name: 'Tavuk', category: 'mandira' },
  { name: 'Tavuk Göğsü', category: 'mandira', aliases: ['tavuk gogus', 'bonfile'] },
  { name: 'Tavuk But', category: 'mandira', aliases: ['baget'] },
  { name: 'Tavuk Kanat', category: 'mandira' },
  { name: 'Balık', category: 'mandira' },
  { name: 'Somon', category: 'mandira' },
  { name: 'Hamsi', category: 'mandira' },
  { name: 'Bal', category: 'mandira', aliases: ['suzme bal'] },
  { name: 'Reçel', category: 'mandira', aliases: ['cilek receli', 'visne receli'] },
  { name: 'Tahin', category: 'mandira' },
  { name: 'Pekmez', category: 'mandira' },
  { name: 'Helva', category: 'mandira' },
  { name: 'Fıstık Ezmesi', category: 'mandira' },
  { name: 'Çikolata Kreması', category: 'mandira', aliases: ['nutella', 'sarelle', 'fındık kreması'] },
  { name: 'Dondurma', category: 'mandira' },
  { name: 'Puding', category: 'mandira' },

  // KURU GIDA (Fırın, Bakliyat, Baharat, İçecek, Atıştırmalık)
  { name: 'Ekmek', category: 'kurugida' },
  { name: 'Tam Buğday Ekmek', category: 'kurugida', aliases: ['kepekli ekmek'] },
  { name: 'Tost Ekmeği', category: 'kurugida', aliases: ['tost ekmek'] },
  { name: 'Lavaş', category: 'kurugida' },
  { name: 'Yufka', category: 'kurugida' },
  { name: 'Simit', category: 'kurugida' },
  { name: 'Pide', category: 'kurugida' },
  { name: 'Galeta Unu', category: 'kurugida' },
  { name: 'Makarna', category: 'kurugida', aliases: ['spagetti'] },
  { name: 'Erişte', category: 'kurugida' },
  { name: 'Şehriye', category: 'kurugida', aliases: ['tel sehriye', 'arpa sehriye'] },
  { name: 'Pirinç', category: 'kurugida' },
  { name: 'Bulgur', category: 'kurugida', aliases: ['pilavlik bulgur', 'koftelik bulgur'] },
  { name: 'Kırmızı Mercimek', category: 'kurugida', aliases: ['mercimek'] },
  { name: 'Yeşil Mercimek', category: 'kurugida' },
  { name: 'Nohut', category: 'kurugida' },
  { name: 'Kuru Fasulye', category: 'kurugida' },
  { name: 'Barbunya', category: 'kurugida' },
  { name: 'Un', category: 'kurugida' },
  { name: 'İrmik', category: 'kurugida' },
  { name: 'Nişasta', category: 'kurugida' },
  { name: 'Kabartma Tozu', category: 'kurugida' },
  { name: 'Vanilya', category: 'kurugida' },
  { name: 'Maya', category: 'kurugida', aliases: ['kuru maya', 'instant maya'] },
  { name: 'Şeker', category: 'kurugida', aliases: ['toz seker'] },
  { name: 'Küp Şeker', category: 'kurugida' },
  { name: 'Pudra Şekeri', category: 'kurugida' },
  { name: 'Tuz', category: 'kurugida' },
  { name: 'Karabiber', category: 'kurugida' },
  { name: 'Pul Biber', category: 'kurugida' },
  { name: 'Kimyon', category: 'kurugida' },
  { name: 'Kekik', category: 'kurugida' },
  { name: 'Kuru Nane', category: 'kurugida', aliases: ['nane'] },
  { name: 'Sumak', category: 'kurugida' },
  { name: 'Tarçın', category: 'kurugida' },
  { name: 'Salça', category: 'kurugida', aliases: ['domates salcasi'] },
  { name: 'Biber Salçası', category: 'kurugida' },
  { name: 'Zeytinyağı', category: 'kurugida', aliases: ['zeytinyag'] },
  { name: 'Ayçiçek Yağı', category: 'kurugida', aliases: ['sivi yag', 'aycicek yag'] },
  { name: 'Sirke', category: 'kurugida' },
  { name: 'Elma Sirkesi', category: 'kurugida' },
  { name: 'Üzüm Sirkesi', category: 'kurugida' },
  { name: 'Nar Ekşisi', category: 'kurugida' },
  { name: 'Ketçap', category: 'kurugida' },
  { name: 'Mayonez', category: 'kurugida' },
  { name: 'Hardal', category: 'kurugida' },
  { name: 'Soya Sosu', category: 'kurugida' },
  { name: 'Ton Balığı', category: 'kurugida', aliases: ['ton balik'] },
  { name: 'Mısır Konservesi', category: 'kurugida', aliases: ['konserve misir'] },
  { name: 'Garnitür', category: 'kurugida' },
  { name: 'Turşu', category: 'kurugida', aliases: ['salatalik tursusu'] },
  { name: 'Çay', category: 'kurugida', aliases: ['siyah cay'] },
  { name: 'Yeşil Çay', category: 'kurugida' },
  { name: 'Ihlamur', category: 'kurugida' },
  { name: 'Türk Kahvesi', category: 'kurugida', aliases: ['kahve'] },
  { name: 'Filtre Kahve', category: 'kurugida' },
  { name: 'Granül Kahve', category: 'kurugida', aliases: ['nescafe'] },
  { name: 'Su', category: 'kurugida', aliases: ['icme suyu'] },
  { name: 'Damacana Su', category: 'kurugida', aliases: ['damacana'] },
  { name: 'Maden Suyu', category: 'kurugida', aliases: ['soda', 'madensuyu'] },
  { name: 'Meyve Suyu', category: 'kurugida', aliases: ['meyvesuyu', 'visne suyu', 'portakal suyu', 'seftali suyu'] },
  { name: 'Limonata', category: 'kurugida' },
  { name: 'Kola', category: 'kurugida', aliases: ['cola', 'coca cola'] },
  { name: 'Gazoz', category: 'kurugida' },
  { name: 'Soğuk Çay', category: 'kurugida', aliases: ['ice tea', 'icetea'] },
  { name: 'Bisküvi', category: 'kurugida', aliases: ['biskuvit', 'puskevit'] },
  { name: 'Kraker', category: 'kurugida', aliases: ['cubuk kraker'] },
  { name: 'Çikolata', category: 'kurugida', aliases: ['cikolota'] },
  { name: 'Gofret', category: 'kurugida' },
  { name: 'Cips', category: 'kurugida' },
  { name: 'Fındık', category: 'kurugida' },
  { name: 'Ceviz', category: 'kurugida' },
  { name: 'Badem', category: 'kurugida' },
  { name: 'Antep Fıstığı', category: 'kurugida', aliases: ['fistik', 'yer fistigi'] },
  { name: 'Çekirdek', category: 'kurugida', aliases: ['ay cekirdegi'] },
  { name: 'Kuruyemiş', category: 'kurugida', aliases: ['kuru yemis'] },
  { name: 'Kuru Üzüm', category: 'kurugida' },
  { name: 'Kuru Kayısı', category: 'kurugida' },
  { name: 'Yulaf Ezmesi', category: 'kurugida', aliases: ['yulaf'] },
  { name: 'Mısır Gevreği', category: 'kurugida', aliases: ['cornflakes', 'gevrek'] },
  { name: 'Hazır Çorba', category: 'kurugida', aliases: ['corba'] },

  // HİJYEN & TEMİZLİK
  { name: 'Çamaşır Deterjanı', category: 'hijyen', aliases: ['deterjan', 'camasir deterjan'] },
  { name: 'Yumuşatıcı', category: 'hijyen', aliases: ['camasir yumusatici'] },
  { name: 'Bulaşık Deterjanı', category: 'hijyen', aliases: ['bulasik deterjan', 'pril', 'fairy'] },
  { name: 'Bulaşık Tableti', category: 'hijyen', aliases: ['makine tableti', 'bulasik makinesi tableti'] },
  { name: 'Bulaşık Parlatıcı', category: 'hijyen', aliases: ['parlatici'] },
  { name: 'Bulaşık Tuzu', category: 'hijyen' },
  { name: 'Çamaşır Suyu', category: 'hijyen', aliases: ['domestos'] },
  { name: 'Yüzey Temizleyici', category: 'hijyen' },
  { name: 'Krem Temizleyici', category: 'hijyen', aliases: ['cif'] },
  { name: 'Kireç Çözücü', category: 'hijyen', aliases: ['porcoz'] },
  { name: 'Yağ Çözücü', category: 'hijyen' },
  { name: 'Cam Temizleyici', category: 'hijyen', aliases: ['camsil'] },
  { name: 'Çöp Poşeti', category: 'hijyen', aliases: ['cop torbasi', 'cop poset'] },
  { name: 'Bulaşık Süngeri', category: 'hijyen', aliases: ['sunger'] },
  { name: 'Temizlik Bezi', category: 'hijyen', aliases: ['mikrofiber bez'] },
  { name: 'Temizlik Eldiveni', category: 'hijyen', aliases: ['eldiven'] },
  { name: 'Streç Film', category: 'hijyen', aliases: ['strec'] },
  { name: 'Alüminyum Folyo', category: 'hijyen', aliases: ['folyo'] },
  { name: 'Pişirme Kağıdı', category: 'hijyen', aliases: ['yagli kagit'] },
  { name: 'Buzdolabı Poşeti', category: 'hijyen', aliases: ['kilitli poset'] },
  { name: 'Tuvalet Kağıdı', category: 'hijyen', aliases: ['tuvalet kagit', 'wc kagidi'] },
  { name: 'Kağıt Havlu', category: 'hijyen', aliases: ['havlu kagit'] },
  { name: 'Peçete', category: 'hijyen' },
  { name: 'Islak Mendil', category: 'hijyen' },
  { name: 'Cep Mendili', category: 'hijyen', aliases: ['kagit mendil', 'mendil'] },
  { name: 'Sıvı Sabun', category: 'hijyen', aliases: ['sabun'] },
  { name: 'Katı Sabun', category: 'hijyen' },
  { name: 'Şampuan', category: 'hijyen', aliases: ['sanpuan'] },
  { name: 'Saç Kremi', category: 'hijyen' },
  { name: 'Duş Jeli', category: 'hijyen' },
  { name: 'Diş Macunu', category: 'hijyen' },
  { name: 'Diş Fırçası', category: 'hijyen' },
  { name: 'Diş İpi', category: 'hijyen' },
  { name: 'Ağız Suyu', category: 'hijyen' },
  { name: 'Deodorant', category: 'hijyen', aliases: ['roll on'] },
  { name: 'Kolonya', category: 'hijyen' },
  { name: 'El Kremi', category: 'hijyen', aliases: ['krem'] },
  { name: 'Pamuk', category: 'hijyen', aliases: ['makyaj pamugu'] },
  { name: 'Kulak Çubuğu', category: 'hijyen' },
  { name: 'Tıraş Bıçağı', category: 'hijyen', aliases: ['jilet'] },
  { name: 'Tıraş Köpüğü', category: 'hijyen' },

  // DİĞER
  { name: 'Pil', category: 'diger', aliases: ['kalem pil'] },
  { name: 'Ampul', category: 'diger' },
  { name: 'Kedi Maması', category: 'diger', aliases: ['kedi kumu'] },
  { name: 'Köpek Maması', category: 'diger' },
  { name: 'Çakmak', category: 'diger' },
  { name: 'Koli Bandı', category: 'diger', aliases: ['bant'] },

  // YAPILACAKLAR / İŞLER
  { name: 'Elektrik Faturası Öde', category: 'isler', aliases: ['elektrik faturasi'] },
  { name: 'Su Faturası Öde', category: 'isler', aliases: ['su faturasi'] },
  { name: 'Doğalgaz Faturası Öde', category: 'isler', aliases: ['dogalgaz faturasi'] },
  { name: 'İnternet Faturası Öde', category: 'isler', aliases: ['internet faturasi'] },
  { name: 'Telefon Faturası Öde', category: 'isler', aliases: ['telefon faturasi'] },
  { name: 'Aidat Öde', category: 'isler', aliases: ['aidat'] },
  { name: 'Kira Öde', category: 'isler', aliases: ['kira'] },
  { name: 'Kargo Gönder', category: 'isler' },
  { name: 'Kargo Al', category: 'isler', aliases: ['kargo teslim al'] },
  { name: 'Eczaneye Uğra', category: 'isler', aliases: ['eczane', 'ilac al'] },
  { name: 'Bankaya Uğra', category: 'isler', aliases: ['banka'] },
  { name: 'Kuru Temizleme', category: 'isler' },
  { name: 'Terziye Uğra', category: 'isler', aliases: ['terzi'] },
  { name: 'Benzin Al', category: 'isler', aliases: ['yakit al'] },
  { name: 'Araba Yıkat', category: 'isler' },
  { name: 'Doktor Randevusu', category: 'isler', aliases: ['randevu'] },
];

const CATEGORY_QUERY_ALIASES = {
  manav: ['manav', 'sebze', 'meyve', 'yesillik'],
  mandira: ['mandira', 'sut urunleri', 'kahvaltilik', 'sarkuteri', 'et'],
  kurugida: ['kuru gida', 'kurugida', 'bakliyat', 'icecek', 'atistirmalik', 'baharat', 'firin'],
  hijyen: ['hijyen', 'temizlik', 'bakim', 'kisisel bakim'],
  diger: ['diger'],
  isler: ['isler', 'yapilacaklar', 'yapilacak', 'gorev', 'fatura', 'kargo'],
};

const INDEXED_CATALOG = BUILTIN_CATALOG.map((item) => {
  const key = normalizeText(item.name);
  const compactKey = key.replace(/\s+/g, '');
  const aliasKeys = (item.aliases || []).map((a) => normalizeText(a));
  const compactAliases = aliasKeys.map((a) => a.replace(/\s+/g, ''));
  return {
    ...item,
    key,
    compactKey,
    aliasKeys,
    compactAliases,
  };
});

/**
 * Damerau-Levenshtein edit distance (treats adjacent transpositions like 'domtaes' as distance 1).
 */
export function editDistance(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  if (Math.abs(m - n) > 3) return Math.abs(m - n);

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[m][n];
}

function isSafeTypoMatch(inputCompact, targetCompact) {
  if (!inputCompact || !targetCompact) return false;
  if (inputCompact === targetCompact) return true;

  const maxLen = Math.max(inputCompact.length, targetCompact.length);
  const minLen = Math.min(inputCompact.length, targetCompact.length);
  if (minLen < 4) return false;

  const dist = editDistance(inputCompact, targetCompact);

  // Guard against matching totally different short words (e.g., "elma" vs "etma")
  if (maxLen <= 6) {
    return dist <= 1 && (inputCompact[0] === targetCompact[0] || inputCompact[1] === targetCompact[0]);
  }
  if (maxLen <= 10) {
    return dist <= 2 && inputCompact[0] === targetCompact[0];
  }
  return dist <= 2;
}

/**
 * Detects if the user is typing a category name (e.g., "manav", "mandıra", "hijyen", "kuru")
 * so we can horizontally browse that category's products right above the input bar.
 */
export function matchCategoryQuery(rawInput) {
  const q = normalizeText(rawInput);
  if (q.length < 3) return null;

  for (const [catId, aliases] of Object.entries(CATEGORY_QUERY_ALIASES)) {
    for (const alias of aliases) {
      if (q === alias || (q.length >= 4 && alias.startsWith(q))) {
        return catId;
      }
      if (q.length >= 5 && alias.length >= 5 && editDistance(q, alias) <= 1) {
        return catId;
      }
    }
  }
  return null;
}

/**
 * Canonicalizes a user-typed product string against:
 * 1) User's own product catalog (exact or safe typo match)
 * 2) Built-in Turkish grocery & errands catalog (exact, alias, or safe typo match)
 * Returns { name, normalizedKey, category, corrected } so typos like "domate" or "maydonoz"
 * stay clean as "Domates" / "Maydanoz" and never pollute the database.
 */
export function resolveCanonicalInput(rawText, userProducts = []) {
  const trimmed = String(rawText || '').trim();
  const normalized = normalizeText(trimmed);
  const compact = normalized.replace(/\s+/g, '');

  if (!normalized) {
    return { name: '', normalizedKey: '', category: null, corrected: false };
  }

  // 1. Exact match in user's own catalog
  for (const prod of userProducts) {
    const pKey = prod.normalizedKey || normalizeText(prod.name);
    if (pKey === normalized || pKey.replace(/\s+/g, '') === compact) {
      return {
        name: prod.name,
        normalizedKey: pKey,
        category: prod.category || null,
        corrected: prod.name !== trimmed,
      };
    }
  }

  // 2. Exact name or explicit alias match in built-in catalog
  for (const item of INDEXED_CATALOG) {
    if (item.key === normalized || item.compactKey === compact) {
      return {
        name: item.name,
        normalizedKey: item.key,
        category: item.category,
        corrected: item.name.toLocaleLowerCase('tr-TR') !== trimmed.toLocaleLowerCase('tr-TR'),
      };
    }
    if (item.aliasKeys.includes(normalized) || item.compactAliases.includes(compact)) {
      return {
        name: item.name,
        normalizedKey: item.key,
        category: item.category,
        corrected: true,
      };
    }
  }

  // 3. Safe typo match against user's own catalog (closest distance wins)
  let bestUserMatch = null;
  let bestUserDist = Infinity;
  for (const prod of userProducts) {
    const pKey = prod.normalizedKey || normalizeText(prod.name);
    const pCompact = pKey.replace(/\s+/g, '');
    if (isSafeTypoMatch(compact, pCompact)) {
      const dist = editDistance(compact, pCompact);
      if (dist < bestUserDist) {
        bestUserDist = dist;
        bestUserMatch = {
          name: prod.name,
          normalizedKey: pKey,
          category: prod.category || null,
          corrected: true,
        };
      }
    }
  }
  if (bestUserMatch) return bestUserMatch;

  // 4. Safe typo match against built-in catalog
  let bestCatalogMatch = null;
  let bestCatalogDist = Infinity;
  for (const item of INDEXED_CATALOG) {
    if (isSafeTypoMatch(compact, item.compactKey)) {
      const dist = editDistance(compact, item.compactKey);
      if (dist < bestCatalogDist) {
        bestCatalogDist = dist;
        bestCatalogMatch = {
          name: item.name,
          normalizedKey: item.key,
          category: item.category,
          corrected: true,
        };
      }
    }
  }
  if (bestCatalogMatch) return bestCatalogMatch;

  // 5. Custom item: preserve user's exact text cleanly
  return {
    name: trimmed,
    normalizedKey: normalized,
    category: null,
    corrected: false,
  };
}

/**
 * Builds ranked autocomplete suggestions for the bottom dock:
 * - If input matches a category ("manav", "mandıra", "hijyen", "kuru gıda", "işler"),
 *   returns all items in that category (user's frequent items first, then built-in catalog).
 * - Otherwise matches by prefix, substring, alias, and fuzzy typo distance.
 */
export function buildSuggestions(rawInput, scoredProducts = [], activeKeysSet = new Set()) {
  const q = normalizeText(rawInput);
  if (!q) return { mode: 'none', categoryId: null, items: [] };

  const compactQ = q.replace(/\s+/g, '');
  const matchedCatId = matchCategoryQuery(q);

  if (matchedCatId) {
    const items = [];
    const seen = new Set();

    for (const prod of scoredProducts) {
      if ((prod.category || 'diger') !== matchedCatId) continue;
      const key = prod.normalizedKey || normalizeText(prod.name);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      items.push({
        name: prod.name,
        category: matchedCatId,
        count: prod.purchaseCount || 0,
        inList: activeKeysSet.has(key),
        lastQuantity: prod.lastQuantity || 1,
      });
    }

    for (const entry of INDEXED_CATALOG) {
      if (entry.category !== matchedCatId) continue;
      if (seen.has(entry.key)) continue;
      seen.add(entry.key);
      items.push({
        name: entry.name,
        category: entry.category,
        count: 0,
        inList: activeKeysSet.has(entry.key),
        lastQuantity: 1,
      });
    }

    return { mode: 'category', categoryId: matchedCatId, items: items.slice(0, 28) };
  }

  const scored = [];
  const seen = new Set();

  const evaluateCandidate = (name, key, compactKey, aliasKeys, category, count, lastQuantity, baseBonus) => {
    if (seen.has(key)) return;

    let rank = 0;
    if (key === q || compactKey === compactQ) {
      rank = 1000;
    } else if (key.startsWith(q) || compactKey.startsWith(compactQ)) {
      rank = 800;
    } else if (aliasKeys.some((a) => a === q || a.startsWith(q))) {
      rank = 720;
    } else if (key.includes(q) || compactKey.includes(compactQ)) {
      rank = 600;
    } else if (aliasKeys.some((a) => a.includes(q))) {
      rank = 540;
    } else if (isSafeTypoMatch(compactQ, compactKey)) {
      const dist = editDistance(compactQ, compactKey);
      rank = 500 - dist * 60;
    }

    if (rank > 0) {
      seen.add(key);
      scored.push({
        name,
        category,
        count,
        inList: activeKeysSet.has(key),
        lastQuantity,
        rank: rank + baseBonus + Math.min(120, count * 12),
      });
    }
  };

  for (const prod of scoredProducts) {
    const key = prod.normalizedKey || normalizeText(prod.name);
    if (!key) continue;
    evaluateCandidate(
      prod.name,
      key,
      key.replace(/\s+/g, ''),
      [],
      prod.category || 'diger',
      prod.purchaseCount || 0,
      prod.lastQuantity || 1,
      90
    );
  }

  for (const entry of INDEXED_CATALOG) {
    evaluateCandidate(
      entry.name,
      entry.key,
      entry.compactKey,
      entry.aliasKeys,
      entry.category,
      0,
      1,
      0
    );
  }

  scored.sort((a, b) => b.rank - a.rank);

  return {
    mode: 'search',
    categoryId: null,
    items: scored.slice(0, 10),
  };
}
