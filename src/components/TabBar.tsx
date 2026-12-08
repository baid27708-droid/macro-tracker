import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';
import { Icon } from './Icon';
import type { IconName } from './Icon';

export type TabKey = 'today' | 'stats' | 'settings';
export type TabTarget = TabKey | 'add';

const TABS: { key: TabTarget; label: string; icon: IconName }[] = [
  { key: 'today', label: '今日', icon: 'today' },
  { key: 'add', label: '记录', icon: 'add' },
  { key: 'stats', label: '统计', icon: 'stats' },
  { key: 'settings', label: '设置', icon: 'settings' },
];

interface Props {
  active: TabKey;
  onPress: (target: TabTarget) => void;
}

export function TabBar({ active, onPress }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {TABS.map((tab) => {
        const isActive = tab.key !== 'add' && tab.key === active;
        const color = isActive ? colors.primary : colors.faint;
        const isAdd = tab.key === 'add';
        return (
          <Pressable
            key={tab.key}
            onPress={() => onPress(tab.key)}
            style={styles.item}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={tab.label}
          >
            <Icon name={tab.icon} color={isAdd ? colors.primary : color} size={isAdd ? 25 : 21} />
            <Text style={[styles.label, { color: isAdd ? colors.primary : color }]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
  },
});
