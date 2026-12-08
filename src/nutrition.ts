import { colors } from './theme';
import type { Entry, Goals, MacroKey, Macros } from './types';

export interface MacroMeta {
  key: MacroKey;
  /** 全称 */
  label: string;
  /** 简称 */
  short: string;
  color: string;
}

export const MACRO_LIST: MacroMeta[] = [
  { key: 'carbs', label: '碳水化合物', short: '碳水', color: colors.carbs },
  { key: 'protein', label: '蛋白质', short: '蛋白', color: colors.protein },
  { key: 'fat', label: '脂肪', short: '脂肪', color: colors.fat },
];

export const EMPTY_MACROS: Macros = { carbs: 0, protein: 0, fat: 0 };

/** 每克热量：碳水 4 / 蛋白 4 / 脂肪 9 */
export const KCAL_PER_GRAM = { carbs: 4, protein: 4, fat: 9 } as const;

export function kcalOf(m: Macros): number {
  return (
    m.carbs * KCAL_PER_GRAM.carbs +
    m.protein * KCAL_PER_GRAM.protein +
    m.fat * KCAL_PER_GRAM.fat
  );
}

export function sumMacros(list: Macros[]): Macros {
  return list.reduce<Macros>(
    (acc, m) => ({
      carbs: acc.carbs + m.carbs,
      protein: acc.protein + m.protein,
      fat: acc.fat + m.fat,
    }),
    { ...EMPTY_MACROS },
  );
}

export function entriesOfDate(entries: Entry[], date: string): Entry[] {
  return entries.filter((e) => e.date === date);
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/** 整数直接显示，否则保留 1 位小数 */
export function fmtNum(n: number): string {
  const r = round1(n);
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

export function fmtInt(n: number): string {
  return String(Math.round(n));
}

/** 热量目标 = 三大营养素目标折算 */
export function calorieGoal(goals: Goals): number {
  return kcalOf(goals);
}

/** 完成度，0 ~ 1 */
export function macroPercent(value: number, goal: number): number {
  if (!Number.isFinite(goal) || goal <= 0) return 0;
  const p = value / goal;
  return p < 0 ? 0 : p > 1 ? 1 : p;
}
