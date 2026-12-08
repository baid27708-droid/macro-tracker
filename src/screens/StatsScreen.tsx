import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { Segmented } from '../components/Segmented';
import { formatShort, lastNDays, todayKey, weekdayCn } from '../date';
import { fmtNum, MACRO_LIST, sumMacros } from '../nutrition';
import { colors } from '../theme';
import type { DayTypes, Entry, Macros, MacroKey, PlanKey, Plans } from '../types';

type Period = '7' | '30';

const CHART_HEIGHT = 148;

interface Props {
  entries: Entry[];
  plans: Plans;
  dayTypes: DayTypes;
  defaultPlan: PlanKey;
}

export function StatsScreen({ entries, plans, dayTypes, defaultPlan }: Props) {
  const insets = useSafeAreaInsets();
  const [period, setPeriod] = useState<Period>('7');
  const [metric, setMetric] = useState<MacroKey>('carbs');

  const days = useMemo(() => lastNDays(period === '7' ? 7 : 30), [period]);

  const daily = useMemo(() => {
    const map = new Map<string, Entry[]>();
    for (const entry of entries) {
      const list = map.get(entry.date);
      if (list) list.push(entry);
      else map.set(entry.date, [entry]);
    }
    return days.map((date) => ({ date, macros: sumMacros(map.get(date) ?? []) }));
  }, [entries, days]);

  /** 某一天该对照的目标：当天选的日型，没选过就用默认日型 */
  const goalOf = (date: string): Macros => plans[dayTypes[date] ?? defaultPlan];

  const activeMeta = MACRO_LIST.find((m) => m.key === metric) ?? MACRO_LIST[0];
  // 留 6% 顶部余量，目标线不会贴着图顶
  const maxValue =
    Math.max(
      1,
      ...daily.map((d) => d.macros[metric]),
      ...daily.map((d) => goalOf(d.date)[metric]),
    ) * 1.06;

  const recordedDays = daily.filter(
    (d) => d.macros.carbs + d.macros.protein + d.macros.fat > 0,
  ).length;
  const cutDays = daily.filter((d) => (dayTypes[d.date] ?? defaultPlan) === 'cut').length;

  const summary = MACRO_LIST.map((meta) => {
    const total = daily.reduce((acc, d) => acc + d.macros[meta.key], 0);
    const hit = daily.filter((d) => {
      const recorded = d.macros.carbs + d.macros.protein + d.macros.fat > 0;
      const goal = goalOf(d.date)[meta.key];
      return recorded && goal > 0 && d.macros[meta.key] >= goal;
    }).length;
    return { ...meta, avg: recordedDays > 0 ? total / recordedDays : 0, hit };
  });

  const showLabel = (index: number) =>
    period === '7' ? true : index % 5 === 0 || index === daily.length - 1;
  const dayLabel = (date: string) =>
    period === '7' ? weekdayCn(date).replace('周', '') : formatShort(date);

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.title}>统计</Text>
        <Text style={styles.subtitle}>看看最近吃得稳不稳</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Segmented
          options={[
            { value: '7', label: '近 7 天' },
            { value: '30', label: '近 30 天' },
          ]}
          value={period}
          onChange={setPeriod}
        />

        <Card style={styles.chartCard}>
          <Segmented
            options={MACRO_LIST.map((m) => ({ value: m.key, label: m.short }))}
            value={metric}
            onChange={setMetric}
          />

          <View style={styles.chart}>
            <View style={styles.barsRow}>
              {daily.map((day) => {
                const value = day.macros[metric];
                const dayGoal = goalOf(day.date)[metric];
                const height = maxValue > 0 ? (value / maxValue) * CHART_HEIGHT : 0;
                const tickBottom = maxValue > 0 ? (dayGoal / maxValue) * CHART_HEIGHT : 0;
                const isToday = day.date === todayKey();
                return (
                  <View key={day.date} style={styles.barCol}>
                    <View style={styles.barArea}>
                      <View
                        style={[
                          styles.bar,
                          {
                            height,
                            backgroundColor: activeMeta.color,
                            opacity: isToday ? 1 : 0.62,
                          },
                        ]}
                      />
                      {dayGoal > 0 ? (
                        <View style={[styles.goalTick, { bottom: tickBottom }]} />
                      ) : null}
                    </View>
                  </View>
                );
              })}
            </View>

            <View style={styles.xRow}>
              {daily.map((day, index) => (
                <View key={day.date} style={styles.barCol}>
                  {showLabel(index) ? (
                    <Text style={styles.xLabel}>{dayLabel(day.date)}</Text>
                  ) : null}
                  {period === '7' ? (
                    <Text style={styles.planChar}>
                      {(dayTypes[day.date] ?? defaultPlan) === 'cut' ? '减' : '增'}
                    </Text>
                  ) : null}
                </View>
              ))}
            </View>

            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendBar, { backgroundColor: activeMeta.color }]} />
                <Text style={styles.legendText}>当天摄入</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={styles.legendTick} />
                <Text style={styles.legendText}>当天目标</Text>
              </View>
            </View>

            <Text style={styles.planCount}>
              近 {days.length} 天：减脂 {cutDays} 天 · 增肌 {days.length - cutDays} 天
            </Text>
          </View>
        </Card>

        <Card style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Text style={styles.summaryTitle}>近 {days.length} 天平均</Text>
            <Text style={styles.summaryMeta}>有记录 {recordedDays} 天</Text>
          </View>

          <View style={styles.tableHead}>
            <Text style={[styles.colLabel, styles.headText]}>营养素</Text>
            <Text style={[styles.col, styles.headText, styles.right]}>平均</Text>
            <Text style={[styles.col, styles.headText, styles.right]}>达标</Text>
          </View>

          {summary.map((row) => (
            <View key={row.key} style={styles.tableRow}>
              <View style={[styles.colLabel, styles.labelWrap]}>
                <View style={[styles.dot, { backgroundColor: row.color }]} />
                <Text style={styles.cellText}>{row.short}</Text>
              </View>
              <Text style={[styles.col, styles.right, styles.cellText]}>
                {recordedDays > 0 ? `${fmtNum(row.avg)} g` : '—'}
              </Text>
              <Text style={[styles.col, styles.right, styles.cellText]}>
                {recordedDays > 0 ? `${row.hit} 天` : '—'}
              </Text>
            </View>
          ))}
        </Card>

        <Text style={styles.footnote}>
          「达标」按当天所选日型的目标判断：减脂日对照减脂目标，增肌日对照增肌目标。平均值只按有记录的天数计算。
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: colors.sub,
    marginTop: 4,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 14,
  },
  chartCard: {
    paddingTop: 14,
  },
  chart: {
    marginTop: 18,
  },
  barsRow: {
    height: CHART_HEIGHT,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  barArea: {
    width: '100%',
    height: CHART_HEIGHT,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '58%',
    maxWidth: 26,
    minWidth: 3,
    borderRadius: 4,
  },
  goalTick: {
    position: 'absolute',
    width: '80%',
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.faint,
    opacity: 0.55,
  },
  xRow: {
    flexDirection: 'row',
    marginTop: 6,
  },
  xLabel: {
    fontSize: 9,
    color: colors.faint,
  },
  planChar: {
    fontSize: 8,
    color: colors.faint,
    marginTop: 1,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendBar: {
    width: 8,
    height: 8,
    borderRadius: 2,
  },
  legendTick: {
    width: 12,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.faint,
    opacity: 0.55,
  },
  legendText: {
    fontSize: 10,
    color: colors.faint,
  },
  planCount: {
    fontSize: 10,
    color: colors.faint,
    marginTop: 8,
  },
  summaryCard: {
    paddingTop: 14,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  summaryMeta: {
    fontSize: 11,
    color: colors.faint,
  },
  tableHead: {
    flexDirection: 'row',
    marginTop: 12,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headText: {
    fontSize: 11,
    color: colors.faint,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
  },
  col: {
    flex: 1,
  },
  colLabel: {
    flex: 1.2,
  },
  right: {
    textAlign: 'right',
  },
  labelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },
  cellText: {
    fontSize: 13,
    color: colors.text,
    fontWeight: '600',
  },
  footnote: {
    fontSize: 11,
    lineHeight: 17,
    color: colors.faint,
    paddingHorizontal: 4,
  },
});
