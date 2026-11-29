const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value?.toDate === 'function') return value.toDate();
  if (typeof value?.seconds === 'number') return new Date(value.seconds * 1000);
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function computeNextAvgInterval(prevAvgDays, prevCount, prevLastDate, nowDate = new Date()) {
  const last = toDate(prevLastDate);
  if (!last || prevCount < 1) return prevAvgDays || null;

  const diffDays = (nowDate.getTime() - last.getTime()) / MS_PER_DAY;
  if (diffDays < 0.25) {
    return prevAvgDays || null;
  }

  if (!prevAvgDays || prevCount <= 1) {
    return Math.round(diffDays * 10) / 10;
  }

  // Weighted moving average giving recent behavior slightly more influence
  const blended = prevAvgDays * 0.65 + diffDays * 0.35;
  return Math.round(blended * 10) / 10;
}

export function computeProductScore(product, nowDate = new Date()) {
  const count = product.purchaseCount || 0;
  const lastDate = toDate(product.lastPurchasedAt);
  const daysSinceLast = lastDate
    ? Math.max(0, (nowDate.getTime() - lastDate.getTime()) / MS_PER_DAY)
    : 999;

  const frequencyScore = Math.log2(count + 1) * 42;
  const recencyScore = 30 * Math.exp(-daysSinceLast / 45);

  let dueBonus = 0;
  const avg = product.avgIntervalDays;
  if (count >= 2 && avg && avg >= 1) {
    const ratio = daysSinceLast / avg;
    if (ratio >= 0.85) {
      dueBonus = Math.min(35, (ratio - 0.75) * 40);
    }
  }

  return Math.round((frequencyScore + recencyScore + dueBonus) * 10) / 10;
}

export function isProductDueSoon(product, nowDate = new Date()) {
  const count = product.purchaseCount || 0;
  const avg = product.avgIntervalDays;
  const lastDate = toDate(product.lastPurchasedAt);
  if (count < 2 || !avg || avg < 1 || !lastDate) return false;

  const daysSinceLast = (nowDate.getTime() - lastDate.getTime()) / MS_PER_DAY;
  return daysSinceLast >= avg * 0.85;
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfWeekMonday(date) {
  const dayStart = startOfDay(date);
  const day = dayStart.getDay(); // 0 = Sun, 1 = Mon ...
  const diff = day === 0 ? 6 : day - 1;
  dayStart.setDate(dayStart.getDate() - diff);
  return dayStart;
}

export const TIME_BUCKET_ORDER = [
  'Bugün',
  'Dün',
  'Evvelki Gün',
  'Bu Hafta',
  'Geçen Hafta',
  'Bu Ay',
  'Geçen Ay',
  'Son 3 Ay',
  'Son 6 Ay',
  'Bu Yıl',
  'Geçen Yıl',
  'Daha Eski',
];

export function getTimeBucketLabel(value, nowDate = new Date()) {
  const date = toDate(value);
  if (!date) return 'Bugün';

  const todayStart = startOfDay(nowDate);
  const itemDayStart = startOfDay(date);
  const dayDiff = Math.round((todayStart.getTime() - itemDayStart.getTime()) / MS_PER_DAY);

  if (dayDiff <= 0) return 'Bugün';
  if (dayDiff === 1) return 'Dün';
  if (dayDiff === 2) return 'Evvelki Gün';

  const thisWeekStart = startOfWeekMonday(nowDate);
  if (itemDayStart >= thisWeekStart) return 'Bu Hafta';

  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);
  if (itemDayStart >= lastWeekStart) return 'Geçen Hafta';

  if (
    date.getFullYear() === nowDate.getFullYear() &&
    date.getMonth() === nowDate.getMonth()
  ) {
    return 'Bu Ay';
  }

  const lastMonthDate = new Date(nowDate.getFullYear(), nowDate.getMonth() - 1, 1);
  if (
    date.getFullYear() === lastMonthDate.getFullYear() &&
    date.getMonth() === lastMonthDate.getMonth()
  ) {
    return 'Geçen Ay';
  }

  if (dayDiff <= 90) return 'Son 3 Ay';
  if (dayDiff <= 180) return 'Son 6 Ay';
  if (date.getFullYear() === nowDate.getFullYear()) return 'Bu Yıl';
  if (date.getFullYear() === nowDate.getFullYear() - 1) return 'Geçen Yıl';

  return 'Daha Eski';
}

export function groupByTimeBucket(entries, dateKey = 'purchasedAt', nowDate = new Date()) {
  const buckets = new Map();

  for (const entry of entries) {
    const label = getTimeBucketLabel(entry[dateKey], nowDate);
    if (!buckets.has(label)) {
      buckets.set(label, []);
    }
    buckets.get(label).push(entry);
  }

  return TIME_BUCKET_ORDER.filter((label) => buckets.has(label)).map((label) => ({
    label,
    entries: buckets.get(label),
  }));
}

export function formatShortTime(value, nowDate = new Date()) {
  const date = toDate(value);
  if (!date) return '';

  const todayStart = startOfDay(nowDate);
  const itemDayStart = startOfDay(date);
  const dayDiff = Math.round((todayStart.getTime() - itemDayStart.getTime()) / MS_PER_DAY);

  const timeStr = date.toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (dayDiff <= 0) return timeStr;
  if (dayDiff === 1) return `Dün ${timeStr}`;
  if (dayDiff < 7) return `${dayDiff} gün önce`;

  return date.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    ...(date.getFullYear() !== nowDate.getFullYear() ? { year: 'numeric' } : {}),
  });
}

export function formatIntervalHint(avgDays) {
  if (!avgDays || avgDays < 1) return '';
  const rounded = Math.round(avgDays);
  if (rounded === 1) return 'Her gün';
  if (rounded === 7) return 'Haftada 1';
  if (rounded >= 28 && rounded <= 32) return 'Ayda 1';
  return `~${rounded} günde bir`;
}

export function formatQuantity(qty) {
  if (qty === null || qty === undefined || qty === '') return '1';
  const num = Number(qty);
  if (Number.isNaN(num) || num <= 0) return '1';
  return Number.isInteger(num) ? String(num) : String(num).replace('.', ',');
}
