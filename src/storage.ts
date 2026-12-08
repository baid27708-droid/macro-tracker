import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_SETTINGS } from './types';
import type { DayTypes, Entry, Macros, MealKey, PlanKey, Plans, Settings } from './types';

const ENTRIES_KEY = 'macro.entries.v1';
const SETTINGS_KEY = 'macro.settings.v2';
const DAY_TYPES_KEY = 'macro.daytypes.v1';
/** 旧版本存单套目标的键，只用来迁移 */
const LEGACY_GOALS_KEY = 'macro.goals.v1';

const isMealKey = (v: unknown): v is MealKey =>
  v === 'breakfast' || v === 'lunch' || v === 'dinner' || v === 'snack';

const isPlanKey = (v: unknown): v is PlanKey => v === 'cut' || v === 'bulk';

const toNumber = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0;

const asObject = (v: unknown): Record<string, unknown> =>
  v && typeof v === 'object' ? (v as Record<string, unknown>) : {};

const cloneDefaultSettings = (): Settings => ({
  plans: {
    cut: { ...DEFAULT_SETTINGS.plans.cut },
    bulk: { ...DEFAULT_SETTINGS.plans.bulk },
  },
  defaultPlan: DEFAULT_SETTINGS.defaultPlan,
});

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

function parseMacros(raw: unknown, fallback: Macros): Macros {
  const o = asObject(raw);
  const pick = (key: MacroName): number => {
    const v = o[key];
    return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback[key];
  };
  return { carbs: pick('carbs'), protein: pick('protein'), fat: pick('fat') };
}

type MacroName = 'carbs' | 'protein' | 'fat';

function parsePlans(raw: unknown): Plans {
  const o = asObject(raw);
  return {
    cut: parseMacros(o.cut, DEFAULT_SETTINGS.plans.cut),
    bulk: parseMacros(o.bulk, DEFAULT_SETTINGS.plans.bulk),
  };
}

const round5 = (n: number): number => Math.max(5, Math.round(n / 5) * 5);

export async function loadSettings(): Promise<Settings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const o = asObject(JSON.parse(raw));
      return {
        plans: parsePlans(o.plans),
        defaultPlan: isPlanKey(o.defaultPlan) ? o.defaultPlan : DEFAULT_SETTINGS.defaultPlan,
      };
    }

    // 从旧版「只有一套目标」迁移：旧目标当减脂日，增肌日按热量上调估算，可再改
    const legacy = await AsyncStorage.getItem(LEGACY_GOALS_KEY);
    if (legacy) {
      const cut = parseMacros(JSON.parse(legacy), DEFAULT_SETTINGS.plans.cut);
      return {
        plans: {
          cut,
          bulk: {
            carbs: round5(cut.carbs * 1.3),
            protein: round5(cut.protein * 1.1),
            fat: round5(cut.fat * 1.1),
          },
        },
        defaultPlan: 'cut',
      };
    }

    return cloneDefaultSettings();
  } catch {
    return cloneDefaultSettings();
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export async function loadDayTypes(): Promise<DayTypes> {
  try {
    const raw = await AsyncStorage.getItem(DAY_TYPES_KEY);
    if (!raw) return {};
    const o = asObject(JSON.parse(raw));
    const out: DayTypes = {};
    for (const [date, plan] of Object.entries(o)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(date) && isPlanKey(plan)) out[date] = plan;
    }
    return out;
  } catch {
    return {};
  }
}

export async function saveDayTypes(dayTypes: DayTypes): Promise<void> {
  await AsyncStorage.setItem(DAY_TYPES_KEY, JSON.stringify(dayTypes));
}

export async function clearAll(): Promise<void> {
  await AsyncStorage.multiRemove([ENTRIES_KEY, SETTINGS_KEY, DAY_TYPES_KEY, LEGACY_GOALS_KEY]);
}
