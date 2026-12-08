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
import { fmtInt, fmtNum, kcalOf } from '../nutrition';
import { colors, radius } from '../theme';
import type { Entry, Goals, MacroKey } from '../types';

interface Props {
  goals: Goals;
  entries: Entry[];
  onSaveGoals: (goals: Goals) => void;
  onClearAll: () => void;
}

const MG: { key: MacroKey; label: string; color: string }[] = [
  { key: 'carbs', label: '碳水化合物', color: colors.carbs },
  { key: 'protein', label: '蛋白质', color: colors.protein },
  { key: 'fat', label: '脂肪', color: colors.fat },
];

function parseGoal(text: string, fallback: number): number {
  const v = Number(text.replace(',', '.').trim());
  if (!Number.isFinite(v) || v < 0) return fallback;
  return Math.min(v, 5000);
}

export function SettingsScreen({ goals, entries, onSaveGoals, onClearAll }: Props) {
  const insets = useSafeAreaInsets();
  const [values, setValues] = useState<Record<MacroKey, string>>({
    carbs: fmtNum(goals.carbs),
    protein: fmtNum(goals.protein),
    fat: fmtNum(goals.fat),
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setValues({
      carbs: fmtNum(goals.carbs),
      protein: fmtNum(goals.protein),
      fat: fmtNum(goals.fat),
    });
  }, [goals]);

  const draft: Goals = {
    carbs: parseGoal(values.carbs, goals.carbs),
    protein: parseGoal(values.protein, goals.protein),
    fat: parseGoal(values.fat, goals.fat),
  };
  const canSave =
    draft.carbs !== goals.carbs || draft.protein !== goals.protein || draft.fat !== goals.fat;

  const handleChange = (key: MacroKey, text: string) => {
    setValues((prev) => ({ ...prev, [key]: text }));
    setSaved(false);
  };

  const handleSave = () => {
    onSaveGoals(draft);
    setSaved(true);
  };

  const handleExport = async () => {
    const payload = JSON.stringify(
      {
        app: 'macro-tracker',
        version: 1,
        exportedAt: new Date().toISOString(),
        goals,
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
      `会删除全部 ${entries.length} 条记录和你设置的目标，且无法恢复。`,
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
          <Text style={styles.cardHint}>单位：克 / 天。按自己的情况改，改了立刻生效。</Text>

          {MG.map((item) => (
            <View key={item.key} style={styles.goalRow}>
              <View style={styles.goalLabelWrap}>
                <View style={[styles.dot, { backgroundColor: item.color }]} />
                <Text style={styles.goalLabel}>{item.label}</Text>
              </View>
              <View style={styles.goalInputWrap}>
                <TextInput
                  value={values[item.key]}
                  onChangeText={(text) => handleChange(item.key, text)}
                  keyboardType="decimal-pad"
                  style={styles.goalInput}
                  maxLength={6}
                  selectTextOnFocus
                />
                <Text style={styles.unit}>g</Text>
              </View>
            </View>
          ))}

          <View style={styles.kcalBox}>
            <Text style={styles.kcalLabel}>热量目标（自动折算）</Text>
            <Text style={styles.kcalValue}>{fmtInt(kcalOf(draft))} 千卡 / 天</Text>
          </View>

          <Pressable
            onPress={handleSave}
            disabled={!canSave}
            style={[styles.saveBtn, !canSave && styles.saveBtnDisabled]}
          >
            <Text style={[styles.saveText, !canSave && styles.saveTextDisabled]}>
              {saved ? '已保存 ✓' : canSave ? '保存目标' : '目标未修改'}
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
            三大营养素记录 v1.0.0{'\n'}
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
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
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
  kcalBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 18,
  },
  kcalLabel: {
    fontSize: 11,
    color: colors.sub,
  },
  kcalValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  saveBtn: {
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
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
