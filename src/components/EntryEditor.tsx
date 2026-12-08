import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatMonthDay } from '../date';
import { fmtInt, fmtNum, kcalOf } from '../nutrition';
import { colors, radius } from '../theme';
import { MEALS } from '../types';
import type { Entry, MealKey } from '../types';
import { Segmented } from './Segmented';

export interface DraftData {
  name: string;
  meal: MealKey;
  carbs: number;
  protein: number;
  fat: number;
}

interface Props {
  visible: boolean;
  editing: Entry | null;
  /** 本次要记到哪一天 */
  date: string;
  defaultMeal: MealKey;
  onClose: () => void;
  onSubmit: (data: DraftData, editing: Entry | null) => void;
  onDelete: (id: string) => void;
}

const MACRO_FIELDS = [
  { key: 'carbs', label: '碳水', color: colors.carbs },
  { key: 'protein', label: '蛋白', color: colors.protein },
  { key: 'fat', label: '脂肪', color: colors.fat },
] as const;

const toText = (n: number) => (n > 0 ? fmtNum(n) : '');

/** 接受 "12.5"、"12,5"，非法输入按 0 处理 */
function parseGram(text: string): number {
  const v = Number(text.replace(',', '.').trim());
  if (!Number.isFinite(v) || v <= 0) return 0;
  return Math.min(v, 5000);
}

/** 添加 / 编辑一条记录的底部弹窗 */
export function EntryEditor({
  visible,
  editing,
  date,
  defaultMeal,
  onClose,
  onSubmit,
  onDelete,
}: Props) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [meal, setMeal] = useState<MealKey>(defaultMeal);
  const [carbs, setCarbs] = useState('');
  const [protein, setProtein] = useState('');
  const [fat, setFat] = useState('');

  useEffect(() => {
    if (!visible) return;
    setName(editing?.name ?? '');
    setMeal(editing?.meal ?? defaultMeal);
    setCarbs(editing ? toText(editing.carbs) : '');
    setProtein(editing ? toText(editing.protein) : '');
    setFat(editing ? toText(editing.fat) : '');
  }, [visible, editing, defaultMeal]);

  const values: Record<'carbs' | 'protein' | 'fat', string> = { carbs, protein, fat };
  const setters: Record<'carbs' | 'protein' | 'fat', (text: string) => void> = {
    carbs: setCarbs,
    protein: setProtein,
    fat: setFat,
  };

  const totalKcal = kcalOf({ carbs: parseGram(carbs), protein: parseGram(protein), fat: parseGram(fat) });

  const handleSave = () => {
    const c = parseGram(carbs);
    const p = parseGram(protein);
    const f = parseGram(fat);
    if (c + p + f <= 0) {
      Alert.alert('还没填营养素', '碳水、蛋白质、脂肪至少填一项，单位是克。');
      return;
    }
    onSubmit(
      { name: name.trim() || '未命名食物', meal, carbs: c, protein: p, fat: f },
      editing,
    );
  };

  const confirmDelete = () => {
    if (!editing) return;
    Alert.alert('删除这条记录', '删除后无法恢复。', [
      { text: '取消', style: 'cancel' },
      { text: '删除', style: 'destructive', onPress: () => onDelete(editing.id) },
    ]);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 12) + 8 }]}>
            <View style={styles.handle} />

            <View style={styles.titleRow}>
              <View>
                <Text style={styles.title}>{editing ? '编辑记录' : '添加记录'}</Text>
                <Text style={styles.subtitle}>{formatMonthDay(date)}</Text>
              </View>
              {editing ? (
                <Pressable onPress={confirmDelete} hitSlop={10}>
                  <Text style={styles.deleteText}>删除</Text>
                </Pressable>
              ) : null}
            </View>

            <Text style={styles.fieldLabel}>食物名称</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="例如：米饭、鸡胸肉、牛奶"
              placeholderTextColor={colors.faint}
              style={styles.input}
              maxLength={40}
              returnKeyType="done"
            />

            <Text style={styles.fieldLabel}>餐次</Text>
            <Segmented
              options={MEALS.map((m) => ({ value: m.key, label: m.label }))}
              value={meal}
              onChange={setMeal}
            />

            <Text style={styles.fieldLabel}>营养素（克）</Text>
            <View style={styles.macroRow}>
              {MACRO_FIELDS.map((field) => (
                <View key={field.key} style={styles.macroField}>
                  <View style={styles.macroLabelRow}>
                    <View style={[styles.dot, { backgroundColor: field.color }]} />
                    <Text style={styles.macroLabel}>{field.label}</Text>
                  </View>
                  <View style={styles.macroInputWrap}>
                    <TextInput
                      value={values[field.key]}
                      onChangeText={setters[field.key]}
                      keyboardType="decimal-pad"
                      placeholder="0"
                      placeholderTextColor={colors.faint}
                      style={styles.macroInput}
                      maxLength={7}
                    />
                    <Text style={styles.unit}>g</Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.kcalRow}>
              <Text style={styles.kcalHint}>折合热量（碳水×4 + 蛋白×4 + 脂肪×9）</Text>
              <Text style={styles.kcalValue}>{fmtInt(totalKcal)} 千卡</Text>
            </View>

            <View style={styles.actions}>
              <Pressable onPress={onClose} style={[styles.btn, styles.btnGhost]}>
                <Text style={styles.btnGhostText}>取消</Text>
              </Pressable>
              <Pressable onPress={handleSave} style={[styles.btn, styles.btnPrimary]}>
                <Text style={styles.btnPrimaryText}>保存</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(16, 24, 40, 0.35)',
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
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
  deleteText: {
    fontSize: 14,
    color: colors.danger,
    fontWeight: '600',
    paddingTop: 4,
  },
  fieldLabel: {
    fontSize: 12,
    color: colors.sub,
    fontWeight: '600',
    marginTop: 18,
    marginBottom: 8,
  },
  input: {
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.bg,
    paddingHorizontal: 14,
    fontSize: 15,
    color: colors.text,
    minWidth: 0,
  },
  macroRow: {
    flexDirection: 'row',
    gap: 10,
  },
  macroField: {
    flex: 1,
  },
  macroLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    paddingLeft: 2,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 5,
  },
  macroLabel: {
    fontSize: 12,
    color: colors.sub,
    fontWeight: '600',
  },
  macroInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    paddingRight: 10,
  },
  macroInput: {
    flex: 1,
    minWidth: 0,
    height: 46,
    paddingHorizontal: 12,
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
  },
  unit: {
    fontSize: 12,
    color: colors.faint,
  },
  kcalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  kcalHint: {
    flex: 1,
    fontSize: 11,
    color: colors.sub,
  },
  kcalValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
    marginLeft: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  btn: {
    flex: 1,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnGhost: {
    backgroundColor: colors.track,
  },
  btnGhostText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.sub,
  },
  btnPrimary: {
    backgroundColor: colors.primary,
  },
  btnPrimaryText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
  },
});
