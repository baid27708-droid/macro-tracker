import type { MealKey } from './types';

/** YYYY-MM-DD，按手机本地时区 */
export type DateKey = string;

const WEEK_CN = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

export function toKey(date: Date): DateKey {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function fromKey(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function todayKey(): DateKey {
  return toKey(new Date());
}

export function addDays(key: DateKey, delta: number): DateKey {
  const d = fromKey(key);
  d.setDate(d.getDate() + delta);
  return toKey(d);
}

export function weekdayCn(key: DateKey): string {
  return WEEK_CN[fromKey(key).getDay()];
}

export function formatMonthDay(key: DateKey): string {
  const d = fromKey(key);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

export function formatShort(key: DateKey): string {
  const d = fromKey(key);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

/** 今天 / 昨天 / 前天，其它返回 null */
export function relativeLabel(key: DateKey): string | null {
  const today = todayKey();
  if (key === today) return '今天';
  if (key === addDays(today, -1)) return '昨天';
  if (key === addDays(today, -2)) return '前天';
  return null;
}

/** 以 endKey 结尾、连续 n 天（含 endKey），由早到晚 */
export function lastNDays(n: number, endKey: DateKey = todayKey()): DateKey[] {
  const out: DateKey[] = [];
  for (let i = n - 1; i >= 0; i -= 1) out.push(addDays(endKey, -i));
  return out;
}

/** 按当前时间猜一个默认餐次 */
export function defaultMealForNow(): MealKey {
  const h = new Date().getHours();
  if (h < 10) return 'breakfast';
  if (h < 15) return 'lunch';
  if (h < 21) return 'dinner';
  return 'snack';
}
