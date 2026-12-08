import { StyleSheet, Text, View } from 'react-native';
import { fmtNum, macroPercent } from '../nutrition';
import { colors, radius } from '../theme';

interface Props {
  label: string;
  color: string;
  /** 已摄入，克 */
  value: number;
  /** 目标，克 */
  goal: number;
}

/** 单条营养素进度：数值 + 进度条 + 剩余/超出 */
export function MacroBar({ label, color, value, goal }: Props) {
  const percent = macroPercent(value, goal);
  const remaining = goal - value;
  const over = remaining < -0.05;

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={styles.labelWrap}>
          <View style={[styles.dot, { backgroundColor: color }]} />
          <Text style={styles.label}>{label}</Text>
        </View>
        <View style={styles.valueWrap}>
          <Text style={styles.value}>{fmtNum(value)}</Text>
          <Text style={styles.goal}> / {fmtNum(goal)} g</Text>
        </View>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${Math.round(percent * 100)}%`, backgroundColor: over ? colors.danger : color },
          ]}
        />
      </View>
      {goal > 0 ? (
        <Text style={[styles.hint, over && styles.hintOver]}>
          {over ? `已超 ${fmtNum(-remaining)} g` : `还能吃 ${fmtNum(remaining)} g`}
        </Text>
      ) : (
        <Text style={styles.hint}>未设置目标</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  labelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  label: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '600',
  },
  valueWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  value: {
    fontSize: 15,
    color: colors.text,
    fontWeight: '700',
  },
  goal: {
    fontSize: 12,
    color: colors.sub,
  },
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.track,
    marginTop: 8,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  hint: {
    marginTop: 5,
    fontSize: 11,
    color: colors.faint,
    textAlign: 'right',
  },
  hintOver: {
    color: colors.danger,
  },
});
