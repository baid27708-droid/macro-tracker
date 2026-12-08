import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { MacroBar } from '../components/MacroBar';
import { Segmented } from '../components/Segmented';
import { addDays, formatMonthDay, relativeLabel, todayKey, weekdayCn } from '../date';
import { calorieGoal, fmtInt, fmtNum, kcalOf, MACRO_LIST, sumMacros } from '../nutrition';
import { colors, radius } from '../theme';
import { MEALS, PLANS } from '../types';
import type { Entry, MealKey, PlanKey, Plans } from '../types';

interface Props {
  date: string;
  onChangeDate: (date: string) => void;
  entries: Entry[];
  plans: Plans;
  /** 这一天用哪套目标 */
  planKey: PlanKey;
  onChangePlan: (plan: PlanKey) => void;
  onAdd: (meal: MealKey) => void;
  onEdit: (entry: Entry) => void;
}

export function TodayScreen({
  date,
  onChangeDate,
  entries,
  plans,
  planKey,
  onChangePlan,
  onAdd,
  onEdit,
}: Props) {
  const insets = useSafeAreaInsets();
  const isToday = date === todayKey();
  const rel = relativeLabel(date);
  const goals = plans[planKey];

  const dayEntries = useMemo(() => entries.filter((e) => e.date === date), [entries, date]);
  const totals = useMemo(() => sumMacros(dayEntries), [dayEntries]);

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => onChangeDate(addDays(date, -1))} style={styles.navBtn} hitSlop={8}>
          <Text style={styles.chev}>‹</Text>
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>{rel ?? formatMonthDay(date)}</Text>
          <Text style={styles.subtitle}>
            {rel ? `${formatMonthDay(date)} · ${weekdayCn(date)}` : weekdayCn(date)}
          </Text>
        </View>
        <Pressable
          onPress={() => onChangeDate(addDays(date, 1))}
          disabled={isToday}
          style={[styles.navBtn, isToday && styles.navBtnDisabled]}
          hitSlop={8}
        >
          <Text style={styles.chev}>›</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.planSwitcher}>
          <Segmented
            options={PLANS.map((plan) => ({ value: plan.key, label: plan.label }))}
            value={planKey}
            onChange={onChangePlan}
          />
        </View>

        <Card>
          <View style={styles.calorieRow}>
            <View>
              <Text style={styles.calorieLabel}>已摄入热量</Text>
              <View style={styles.calorieValueRow}>
                <Text style={styles.calorieValue}>{fmtInt(kcalOf(totals))}</Text>
                <Text style={styles.calorieUnit}>千卡</Text>
              </View>
            </View>
            <View style={styles.goalPill}>
              <Text style={styles.goalPillText}>目标 {fmtInt(calorieGoal(goals))}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {MACRO_LIST.map((macro) => (
            <MacroBar
              key={macro.key}
              label={macro.short}
              color={macro.color}
              value={totals[macro.key]}
              goal={goals[macro.key]}
            />
          ))}
        </Card>

        <View style={styles.sectionRow}>
          <View style={styles.sectionLeft}>
            <Text style={styles.sectionTitle}>记录</Text>
            <Text style={styles.sectionCount}>{dayEntries.length} 条</Text>
          </View>
          {!isToday ? (
            <Pressable onPress={() => onChangeDate(todayKey())} style={styles.todayChip} hitSlop={6}>
              <Text style={styles.todayChipText}>回到今天</Text>
            </Pressable>
          ) : null}
        </View>

        <Card style={styles.mealsCard}>
          {MEALS.map((meal, index) => {
            const items = dayEntries
              .filter((e) => e.meal === meal.key)
              .sort((a, b) => a.createdAt - b.createdAt);
            const mealKcal = kcalOf(sumMacros(items));
            return (
              <View key={meal.key} style={[styles.mealBlock, index > 0 && styles.mealDivider]}>
                <View style={styles.mealHeader}>
                  <Text style={styles.mealTitle}>{meal.label}</Text>
                  <View style={styles.spacer} />
                  {items.length > 0 ? (
                    <Text style={styles.mealKcal}>{fmtInt(mealKcal)} 千卡</Text>
                  ) : null}
                  <Pressable onPress={() => onAdd(meal.key)} style={styles.addBtn} hitSlop={10}>
                    <Text style={styles.addBtnText}>＋</Text>
                  </Pressable>
                </View>

                {items.length === 0 ? (
                  <Text style={styles.emptyText}>还没有记录</Text>
                ) : (
                  items.map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => onEdit(item)}
                      style={({ pressed }) => [styles.entryRow, pressed && styles.entryRowPressed]}
                    >
                      <View style={styles.entryMain}>
                        <Text style={styles.entryName} numberOfLines={1}>
                          {item.name || '未命名食物'}
                        </Text>
                        <Text style={styles.entryMacros} numberOfLines={1}>
                          碳 {fmtNum(item.carbs)} · 蛋 {fmtNum(item.protein)} · 脂 {fmtNum(item.fat)} g
                        </Text>
                      </View>
                      <Text style={styles.entryKcal}>{fmtInt(kcalOf(item))}</Text>
                      <Text style={styles.entryKcalUnit}>千卡</Text>
                    </Pressable>
                  ))
                )}
              </View>
            );
          })}
        </Card>

        <View style={styles.tipBox}>
          <Text style={styles.tipText}>
            小提示：记录时只填克数就行，热量会按「碳水×4 + 蛋白×4 + 脂肪×9」自动算出来。
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingBottom: 10,
  },
  navBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnDisabled: {
    opacity: 0.2,
  },
  chev: {
    fontSize: 26,
    color: colors.sub,
    fontWeight: '300',
    lineHeight: 30,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: colors.sub,
    marginTop: 2,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  planSwitcher: {
    marginBottom: 12,
  },
  calorieRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  calorieLabel: {
    fontSize: 12,
    color: colors.sub,
    fontWeight: '600',
  },
  calorieValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 4,
  },
  calorieValue: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
  },
  calorieUnit: {
    fontSize: 12,
    color: colors.sub,
    marginLeft: 4,
  },
  goalPill: {
    backgroundColor: colors.bg,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 4,
  },
  goalPillText: {
    fontSize: 11,
    color: colors.sub,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginTop: 14,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  sectionLeft: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  sectionCount: {
    fontSize: 12,
    color: colors.faint,
    marginLeft: 8,
  },
  todayChip: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  todayChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  mealsCard: {
    paddingVertical: 4,
    paddingHorizontal: 16,
  },
  mealBlock: {
    paddingVertical: 12,
  },
  mealDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  mealHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mealTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  spacer: {
    flex: 1,
  },
  mealKcal: {
    fontSize: 12,
    color: colors.sub,
    marginRight: 10,
  },
  addBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    fontSize: 15,
    color: colors.primary,
    fontWeight: '600',
    lineHeight: 18,
  },
  emptyText: {
    fontSize: 12,
    color: colors.faint,
    marginTop: 8,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    marginTop: 2,
    borderRadius: radius.sm,
    paddingHorizontal: 4,
  },
  entryRowPressed: {
    backgroundColor: colors.bg,
  },
  entryMain: {
    flex: 1,
    marginRight: 8,
  },
  entryName: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  entryMacros: {
    fontSize: 11,
    color: colors.faint,
    marginTop: 2,
  },
  entryKcal: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  entryKcalUnit: {
    fontSize: 10,
    color: colors.faint,
    marginLeft: 3,
  },
  tipBox: {
    marginTop: 16,
    paddingHorizontal: 4,
  },
  tipText: {
    fontSize: 11,
    lineHeight: 17,
    color: colors.faint,
  },
});
