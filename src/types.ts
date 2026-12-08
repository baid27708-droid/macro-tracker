export type MealKey = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type MacroKey = 'carbs' | 'protein' | 'fat';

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

/** 每日目标，单位：克 */
export interface Goals extends Macros {}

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

/** 默认目标（克 / 天），可在设置里改 */
export const DEFAULT_GOALS: Goals = {
  carbs: 250,
  protein: 120,
  fat: 60,
};
