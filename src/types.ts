export type MealKey = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type MacroKey = 'carbs' | 'protein' | 'fat';

/** 日型：减脂日 / 增肌日 */
export type PlanKey = 'cut' | 'bulk';

/** 三大营养素，单位：克 */
export interface Macros {
  carbs: number;
  protein: number;
  fat: number;
}

/** 一条饮食记录 */
export interface Entry extends Macros {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  meal: MealKey;
  name: string;
  createdAt: number;
}

/** 两套每日目标（克 / 天） */
export interface Plans {
  cut: Macros;
  bulk: Macros;
}

export interface Settings {
  plans: Plans;
  /** 没单独指定日型的日子用哪一套 */
  defaultPlan: PlanKey;
}

/** 日期 -> 当天使用的日型 */
export type DayTypes = Record<string, PlanKey>;

export interface MealMeta {
  key: MealKey;
  label: string;
}

export const MEALS: MealMeta[] = [
  { key: 'breakfast', label: '早餐' },
  { key: 'lunch', label: '午餐' },
  { key: 'dinner', label: '晚餐' },
  { key: 'snack', label: '加餐' },
];

export interface PlanMeta {
  key: PlanKey;
  label: string;
  short: string;
}

export const PLANS: PlanMeta[] = [
  { key: 'cut', label: '减脂日', short: '减脂' },
  { key: 'bulk', label: '增肌日', short: '增肌' },
];

/** 默认目标（克 / 天），可在设置里改 */
export const DEFAULT_SETTINGS: Settings = {
  plans: {
    cut: { carbs: 150, protein: 140, fat: 45 },
    bulk: { carbs: 300, protein: 150, fat: 60 },
  },
  defaultPlan: 'cut',
};
