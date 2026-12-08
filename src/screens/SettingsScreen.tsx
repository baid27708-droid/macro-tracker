import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { Segmented } from '../components/Segmented';
import { fmtInt, fmtNum, kcalOf } from '../nutrition';
import { colors, radius } from '../theme';
import { PLANS } from '../types';
import type { DayTypes, Entry, MacroKey, Macros, PlanKey, Plans, Settings } from '../types';

interface Props {
  settings: Settings;
  entries: Entry[];
  dayTypes: DayTypes;
  onSave: (settings: Settings) => void;
  onClearAll: () => void;
}

type DraftPlan = Record<MacroKey, string>;
type Draft = Record<PlanKey, DraftPlan>;

const MACRO_FIELDS: { key: MacroKey; label: string; color: string }[] = [
  { key: 'carbs', label: '碳水化合物', color: colors.carbs },
  { key: 'protein', label: '蛋白质', color: colors.protein },
  { key: 'fat', label: '脂肪', color: colors.fat },
];

const toDraft = (macros: Macros): DraftPlan => ({
  carbs: fmtNum(macros.carbs),
  protein: fmtNum(macros.protein),
  fat: fmtNum(macros.fat),
});

function parseGoal(text: string, fallback: number): number {
  const v = Number(text.replace(',', '.').trim());
  if (!Number.isFinite(v) || v < 0) return fallback;
  return Math.min(v, 5000);
}

export function SettingsScreen({ settings, entries, dayTypes, onSave, onClearAll }: Props) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState<Draft>({
    cut: toDraft(settings.plans.cut),
    bulk: toDraft(settings.plans.bulk),
  });
  const [defaultPlan, setDefaultPlan] = useState<PlanKey>(settings.defaultPlan);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraft({
      cut: toDraft(settings.plans.cut),
      bulk: toDraft(settings.plans.bulk),
    });
    setDefaultPlan(settings.defaultPlan);
  }, [settings]);

  const parsed: Plans = {
    cut: {
      carbs: parseGoal(draft.cut.carbs, settings.plans.cut.carbs),
      protein: parseGoal(draft.cut.protein, settings.plans.cut.protein),
      fat: parseGoal(draft.cut.fat, settings.plans.cut.fat),
    },
    bulk: {
      carbs: parseGoal(draft.bulk.carbs, settings.plans.bulk.carbs),
      protein: parseGoal(draft.bulk.protein, settings.plans.bulk.protein),
      fat: parseGoal(draft.bulk.fat, settings.plans.bulk.fat),
    },
  };

  const dirty =
    defaultPlan !== settings.defaultPlan ||
    parsed.cut.carbs !== settings.plans.cut.carbs ||
    parsed.cut.protein !== settings.plans.cut.protein ||
    parsed.cut.fat !== settings.plans.cut.fat ||
    parsed.bulk.carbs !== settings.plans.bulk.carbs ||
    parsed.bulk.protein !== settings.plans.bulk.protein ||
    parsed.bulk.fat !== settings.plans.bulk.fat;

  const handleChange = (plan: PlanKey, macro: MacroKey, text: string) => {
    setDraft((prev) => ({ ...prev, [plan]: { ...prev[plan], [macro]: text } }));
    setSaved(false);
  };

  const handleSave = () => {
    onSave({ plans: parsed, defaultPlan });
    setSaved(true);
  };

  const handleExport = async () => {
    const payload = JSON.stringify(
      {
        app: 'macro-tracker',
        version: 2,
        exportedAt: new Date().toISOString(),
        settings,
        dayTypes,
        entries,
      },
      null,
      2,
    );
    try {
      await Share.share({ title: '三大营养素记录备份', message: payload });
    } catch {
      Alert.alert('导出失败', '系统分享面板没能打开，请稍后再试。');
    }
  };

  const confirmClear = () => {
    Alert.alert(
      '清空所有数据',
      `会删除全部 ${entries.length} 条记录、两套目标和每天的日型设置，且无法恢复。`,
      [
        { text: '取消', style: 'cancel' },
        { text: '确定清空', style: 'destructive', onPress: onClearAll },
      ],
    );
  };

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.title}>设置</Text>
        <Text style={styles.subtitle}>目标定好，记录才有参照</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card>
          <Text style={styles.cardTitle}>每日目标</Text>
          <Text style={styles.cardHint}>
            减脂日和增肌日分开设。当天用哪一套，在「今日」页顶部切换；热量目标自动折算。
          </Text>

          {PLANS.map((plan, index) => {
            const values = draft[plan.key];
            const macros = parsed[plan.key];
            const isCut = plan.key === 'cut';
            return (
              <View key={plan.key} style={[styles.planBlock, index > 0 && styles.planDivider]}>
                <View style={styles.planHeader}>
                  <View style={[styles.planChip, isCut ? styles.planChipCut : styles.planChipBulk]}>
                    <Text
                      style={[styles.planChipText, { color: isCut ? colors.primary : colors.protein }]}
                    >
                      {plan.label}
                    </Text>
                  </View>
                  <Text style={styles.planKcal}>{fmtInt(kcalOf(macros))} 千卡/天</Text>
                </View>

                {MACRO_FIELDS.map((field) => (
                  <View key={field.key} style={styles.goalRow}>
                    <View style={styles.goalLabelWrap}>
                      <View style={[styles.dot, { backgroundColor: field.color }]} />
                      <Text style={styles.goalLabel}>{field.label}</Text>
                    </View>
                    <View style={styles.goalInputWrap}>
                      <TextInput
                        value={values[field.key]}
                        onChangeText={(text) => handleChange(plan.key, field.key, text)}
                        keyboardType="decimal-pad"
                        style={styles.goalInput}
                        maxLength={6}
                        selectTextOnFocus
                      />
                      <Text style={styles.unit}>g</Text>
                    </View>
                  </View>
                ))}
              </View>
            );
          })}

          <View style={styles.defaultBlock}>
            <Text style={styles.defaultLabel}>新的一天默认用</Text>
            <Segmented
              options={PLANS.map((plan) => ({ value: plan.key, label: plan.label }))}
              value={defaultPlan}
              onChange={(next) => {
                setDefaultPlan(next);
                setSaved(false);
              }}
            />
          </View>

          <Pressable
            onPress={handleSave}
            disabled={!dirty}
            style={[styles.saveBtn, !dirty && styles.saveBtnDisabled]}
          >
            <Text style={[styles.saveText, !dirty && styles.saveTextDisabled]}>
              {dirty ? '保存目标' : saved ? '已保存 ✓' : '目标未修改'}
            </Text>
          </Pressable>
        </Card>

        <Card>
          <Text style={styles.cardTitle}>数据</Text>
          <View style={styles.dataRow}>
            <Text style={styles.dataLabel}>已保存记录</Text>
            <Text style={styles.dataValue}>{entries.length} 条</Text>
          </View>
          <View style={styles.dataRow}>
            <Text style={styles.dataLabel}>指定过日型的日子</Text>
            <Text style={styles.dataValue}>{Object.keys(dayTypes).length} 天</Text>
          </View>
          <View style={styles.dataRow}>
            <Text style={styles.dataLabel}>存储方式</Text>
            <Text style={styles.dataValue}>仅本机</Text>
          </View>

          <Pressable onPress={handleExport} style={styles.linkBtn}>
            <Text style={styles.linkText}>导出备份（分享为文本）</Text>
          </Pressable>
          <Pressable onPress={confirmClear} style={styles.linkBtn}>
            <Text style={[styles.linkText, styles.dangerText]}>清空所有数据</Text>
          </Pressable>
        </Card>

        <Card>
          <Text style={styles.cardTitle}>关于</Text>
          <Text style={styles.aboutText}>
            三大营养素记录 v1.1.0{'\n'}
            数据只保存在这台手机上，不会上传。卸载 App 会一起删除，重要数据请记得导出备份。
          </Text>
        </Card>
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
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  cardHint: {
    fontSize: 11,
    lineHeight: 17,
    color: colors.faint,
    marginTop: 4,
  },
  planBlock: {
    marginTop: 14,
  },
  planDivider: {
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  planChip: {
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  planChipCut: {
    backgroundColor: colors.primarySoft,
  },
  planChipBulk: {
    backgroundColor: colors.successSoft,
  },
  planChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  planKcal: {
    fontSize: 12,
    color: colors.sub,
    fontWeight: '600',
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  goalLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  goalLabel: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
  },
  goalInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    paddingRight: 12,
    width: 120,
  },
  goalInput: {
    flex: 1,
    minWidth: 0,
    height: 42,
    paddingHorizontal: 12,
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'right',
  },
  unit: {
    fontSize: 12,
    color: colors.faint,
    marginLeft: 2,
  },
  defaultBlock: {
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  defaultLabel: {
    fontSize: 12,
    color: colors.sub,
    fontWeight: '600',
    marginBottom: 8,
  },
  saveBtn: {
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  saveBtnDisabled: {
    backgroundColor: colors.track,
  },
  saveText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
  },
  saveTextDisabled: {
    color: colors.faint,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dataLabel: {
    fontSize: 13,
    color: colors.sub,
  },
  dataValue: {
    fontSize: 13,
    color: colors.text,
    fontWeight: '600',
  },
  linkBtn: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  linkText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  dangerText: {
    color: colors.danger,
  },
  aboutText: {
    fontSize: 12,
    lineHeight: 19,
    color: colors.sub,
    marginTop: 8,
  },
});
