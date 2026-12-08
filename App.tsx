import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { EntryEditor } from './src/components/EntryEditor';
import type { DraftData } from './src/components/EntryEditor';
import { TabBar } from './src/components/TabBar';
import type { TabKey, TabTarget } from './src/components/TabBar';
import { defaultMealForNow, todayKey } from './src/date';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { StatsScreen } from './src/screens/StatsScreen';
import { TodayScreen } from './src/screens/TodayScreen';
import {
  clearAll,
  loadDayTypes,
  loadEntries,
  loadSettings,
  saveDayTypes,
  saveEntries,
  saveSettings,
} from './src/storage';
import { colors } from './src/theme';
import { DEFAULT_SETTINGS } from './src/types';
import type { DayTypes, Entry, MealKey, PlanKey, Settings } from './src/types';

interface EditorState {
  visible: boolean;
  editing: Entry | null;
  date: string;
  meal: MealKey;
}

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const initialSettings = (): Settings => ({
  plans: {
    cut: { ...DEFAULT_SETTINGS.plans.cut },
    bulk: { ...DEFAULT_SETTINGS.plans.bulk },
  },
  defaultPlan: DEFAULT_SETTINGS.defaultPlan,
});

export default function App() {
  const [ready, setReady] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [settings, setSettings] = useState<Settings>(initialSettings);
  const [dayTypes, setDayTypes] = useState<DayTypes>({});
  const [tab, setTab] = useState<TabKey>('today');
  const [date, setDate] = useState<string>(todayKey());
  const [editor, setEditor] = useState<EditorState>({
    visible: false,
    editing: null,
    date: todayKey(),
    meal: defaultMealForNow(),
  });

  // 启动时从本地读数据
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [loadedEntries, loadedSettings, loadedDayTypes] = await Promise.all([
        loadEntries(),
        loadSettings(),
        loadDayTypes(),
      ]);
      if (cancelled) return;
      setEntries(loadedEntries);
      setSettings(loadedSettings);
      setDayTypes(loadedDayTypes);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // 数据变化后落盘（ready 之前不写，避免用空数据覆盖）
  useEffect(() => {
    if (ready) void saveEntries(entries);
  }, [entries, ready]);

  useEffect(() => {
    if (ready) void saveSettings(settings);
  }, [settings, ready]);

  useEffect(() => {
    if (ready) void saveDayTypes(dayTypes);
  }, [dayTypes, ready]);

  const openAdd = useCallback(
    (meal: MealKey) => {
      setEditor({ visible: true, editing: null, date, meal });
    },
    [date],
  );

  const openEdit = useCallback((entry: Entry) => {
    setEditor({ visible: true, editing: entry, date: entry.date, meal: entry.meal });
  }, []);

  const closeEditor = useCallback(() => {
    setEditor((prev) => ({ ...prev, visible: false, editing: null }));
  }, []);

  const handleTab = useCallback(
    (target: TabTarget) => {
      if (target === 'add') {
        setEditor({ visible: true, editing: null, date, meal: defaultMealForNow() });
        return;
      }
      setTab(target);
    },
    [date],
  );

  const submitEntry = useCallback(
    (data: DraftData, editing: Entry | null) => {
      const targetDate = editing ? editing.date : editor.date;
      if (editing) {
        setEntries((prev) =>
          prev.map((item) => (item.id === editing.id ? { ...item, ...data } : item)),
        );
      } else {
        setEntries((prev) => [
          ...prev,
          { ...data, id: newId(), date: targetDate, createdAt: Date.now() },
        ]);
      }
      setEditor((prev) => ({ ...prev, visible: false, editing: null }));
      setDate(targetDate);
      setTab('today');
    },
    [editor.date],
  );

  const deleteEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
    setEditor((prev) => ({ ...prev, visible: false, editing: null }));
  }, []);

  /** 切换某一天的日型 */
  const changePlan = useCallback(
    (plan: PlanKey) => {
      setDayTypes((prev) => ({ ...prev, [date]: plan }));
    },
    [date],
  );

  const handleSaveSettings = useCallback((next: Settings) => {
    setSettings(next);
  }, []);

  const handleClearAll = useCallback(async () => {
    await clearAll();
    setEntries([]);
    setSettings(initialSettings());
    setDayTypes({});
    setEditor((prev) => ({ ...prev, visible: false, editing: null }));
    setDate(todayKey());
    setTab('today');
  }, []);

  if (!ready) {
    return (
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <View style={[styles.root, styles.center]}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </SafeAreaProvider>
    );
  }

  const planKey: PlanKey = dayTypes[date] ?? settings.defaultPlan;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={styles.root}>
        <View style={styles.body}>
          {tab === 'today' ? (
            <TodayScreen
              date={date}
              onChangeDate={setDate}
              entries={entries}
              plans={settings.plans}
              planKey={planKey}
              onChangePlan={changePlan}
              onAdd={openAdd}
              onEdit={openEdit}
            />
          ) : null}
          {tab === 'stats' ? (
            <StatsScreen
              entries={entries}
              plans={settings.plans}
              dayTypes={dayTypes}
              defaultPlan={settings.defaultPlan}
            />
          ) : null}
          {tab === 'settings' ? (
            <SettingsScreen
              settings={settings}
              entries={entries}
              dayTypes={dayTypes}
              onSave={handleSaveSettings}
              onClearAll={handleClearAll}
            />
          ) : null}
        </View>

        <TabBar active={tab} onPress={handleTab} />

        <EntryEditor
          visible={editor.visible}
          editing={editor.editing}
          date={editor.date}
          defaultMeal={editor.meal}
          onClose={closeEditor}
          onSubmit={submitEntry}
          onDelete={deleteEntry}
        />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  body: {
    flex: 1,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
