import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { Segmented } from '../components/Segmented';
import { formatShort, lastNDays, todayKey, weekdayCn } from '../date';
import { fmtNum, MACRO_LIST, sumMacros } from '../nutrition';
import { colors } from '../theme';
import type { Entry, Goals, MacroKey } from '../types';

type Period = '7' | '30';

const CHART_HEIGHT = 148;
const DASH_COUNT = 40;

interface Props {
  entries: Entry[];
  goals: Goals;
}

export function StatsScreen({ entries, goals }: Props) {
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

  const activeMeta = MACRO_LIST.find((m) => m.key === metric) ?? MACRO_LIST[0];
  const goal = goals[metric];
  const maxValue = Math.max(goal, 1, ...daily.map((d) => d.macros[metric]));
  const recordedDays = daily.filter(
    (d) => d.macros.carbs + d.macros.protein + d.macros.fat > 0,
  ).length;

  const summary = MACRO_LIST.map((meta) => {
    const total = daily.reduce((acc, d) => acc + d.macros[meta.key], 0);
    const hit = daily.filter(
      (d) =>
        goals[meta.key] > 0 &&
        d.macros[meta.key] >= goals[meta.key] &&
        d.macros.carbs + d.macros.protein + d.macros.fat > 0,
    ).length;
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
                const height = maxValue > 0 ? (value / maxValue) * CHART_HEIGHT : 0;
                const isToday = day.date === todayKey();
                return (
                  <View key={day.date} style={styles.barCol}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height,
                          backgroundColor: activeMeta.color,
                          opacity: isToday ? 1 : 0.65,
                        },
                      ]}
                    />
                  </View>
                );
              })}

              {goal > 0 ? (
                <View
                  style={[styles.targetWrap, { bottom: (goal / maxValue) * CHART_HEIGHT }]}
                  pointerEvents="none"
                >
                  <Text style={styles.targetText}>目标 {fmtNum(goal)}g</Text>
                  <View style={styles.dashRow}>
                    {Array.from({ length: DASH_COUNT }).map((_, i) => (
                      <View key={i} style={styles.dash} />
                    ))}
                  </View>
                </View>
              ) : null}
            </View>

            <View style={styles.xRow}>
              {daily.map((day, index) => (
                <View key={day.date} style={styles.barCol}>
                  {showLabel(index) ? (
                    <Text style={styles.xLabel}>{dayLabel(day.date)}</Text>
                  ) : null}
                </View>
              ))}
            </View>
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
          「达标」指当天该营养素总量达到目标值；平均值只按有记录的天数计算。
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
  bar: {
    width: '58%',
    maxWidth: 26,
    minWidth: 3,
    borderRadius: 4,
  },
  targetWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'flex-end',
  },
  targetText: {
    fontSize: 10,
    color: colors.faint,
    marginBottom: 3,
  },
  dashRow: {
    width: '100%',
    height: 1.5,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dash: {
    width: 3,
    height: 1.5,
    backgroundColor: colors.faint,
    opacity: 0.6,
  },
  xRow: {
    flexDirection: 'row',
    marginTop: 6,
  },
  xLabel: {
    fontSize: 9,
    color: colors.faint,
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
