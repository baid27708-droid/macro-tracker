import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_GOALS } from './types';
import type { Entry, Goals, MealKey } from './types';

const ENTRIES_KEY = 'macro.entries.v1';
const GOALS_KEY = 'macro.goals.v1';

const isMealKey = (v: unknown): v is MealKey =>
  v === 'breakfast' || v === 'lunch' || v === 'dinner' || v === 'snack';

const toNumber = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0;

/** 把任意持久化数据清洗成合法记录，避免坏数据把界面打崩 */
function sanitizeEntries(raw: unknown): Entry[] {
  if (!Array.isArray(raw)) return [];
  const out: Entry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    if (typeof o.id !== 'string' || typeof o.date !== 'string') continue;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(o.date)) continue;
    out.push({
      id: o.id,
      date: o.date,
      meal: isMealKey(o.meal) ? o.meal : 'snack',
      name: typeof o.name === 'string' ? o.name : '',
      carbs: toNumber(o.carbs),
      protein: toNumber(o.protein),
      fat: toNumber(o.fat),
      createdAt: typeof o.createdAt === 'number' ? o.createdAt : 0,
    });
  }
  return out;
}

export async function loadEntries(): Promise<Entry[]> {
  try {
    const raw = await AsyncStorage.getItem(ENTRIES_KEY);
    if (!raw) return [];
    return sanitizeEntries(JSON.parse(raw));
  } catch {
    return [];
  }
}

export async function saveEntries(entries: Entry[]): Promise<void> {
  await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
}

export async function loadGoals(): Promise<Goals> {
  try {
    const raw = await AsyncStorage.getItem(GOALS_KEY);
    if (!raw) return { ...DEFAULT_GOALS };
    const o = JSON.parse(raw) as Record<string, unknown>;
    const pick = (v: unknown, fallback: number): number =>
      typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback;
    return {
      carbs: pick(o.carbs, DEFAULT_GOALS.carbs),
      protein: pick(o.protein, DEFAULT_GOALS.protein),
      fat: pick(o.fat, DEFAULT_GOALS.fat),
    };
  } catch {
    return { ...DEFAULT_GOALS };
  }
}

export async function saveGoals(goals: Goals): Promise<void> {
  await AsyncStorage.setItem(GOALS_KEY, JSON.stringify(goals));
}

export async function clearAll(): Promise<void> {
  await AsyncStorage.multiRemove([ENTRIES_KEY, GOALS_KEY]);
}
