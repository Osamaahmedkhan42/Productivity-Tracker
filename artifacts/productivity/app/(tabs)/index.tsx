import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AddTaskSheet } from "@/components/AddTaskSheet";
import { TaskRow } from "@/components/TaskRow";
import { useTasks } from "@/contexts/TaskContext";
import { useColors } from "@/hooks/useColors";
import { friendlyDate, todayKey } from "@/lib/dates";

export default function TodayScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { tasks, addTask, toggleTask, deleteTask } = useTasks();
  const [sheetOpen, setSheetOpen] = useState(false);

  const today = todayKey();

  const { open, done, total } = useMemo(() => {
    const todays = tasks.filter((t) => t.dueDate === today);
    const open = todays.filter((t) => !t.completed);
    const done = todays.filter((t) => t.completed);
    return { open, done, total: todays.length };
  }, [tasks, today]);

  const progress = total === 0 ? 0 : done.length / total;

  const handleLongPress = (id: string) => {
    if (Platform.OS !== "web")
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert("Delete task?", undefined, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteTask(id) },
    ]);
  };

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={[...open, ...done]}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => (
          <TaskRow
            task={item}
            onToggle={toggleTask}
            onLongPress={handleLongPress}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + 16 + webTopInset,
          paddingBottom: insets.bottom + 140 + webBottomInset,
        }}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>
              {friendlyDate()}
            </Text>
            <Text style={[styles.greeting, { color: colors.foreground }]}>
              Today
            </Text>

            <View
              style={[
                styles.progressCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.progressTop}>
                <View>
                  <Text
                    style={[styles.progressNum, { color: colors.foreground }]}
                  >
                    {done.length}
                    <Text
                      style={[
                        styles.progressDenom,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      {" "}
                      / {total}
                    </Text>
                  </Text>
                  <Text
                    style={[
                      styles.progressLabel,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    tasks complete
                  </Text>
                </View>
                <View
                  style={[
                    styles.percentBadge,
                    { backgroundColor: colors.accent },
                  ]}
                >
                  <Text
                    style={[
                      styles.percentText,
                      { color: colors.accentForeground },
                    ]}
                  >
                    {Math.round(progress * 100)}%
                  </Text>
                </View>
              </View>
              <View
                style={[styles.progressTrack, { backgroundColor: colors.muted }]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: colors.primary,
                      width: `${Math.max(progress * 100, total === 0 ? 0 : 4)}%`,
                    },
                  ]}
                />
              </View>
            </View>

            {open.length > 0 ? (
              <Text
                style={[styles.section, { color: colors.mutedForeground }]}
              >
                UP NEXT
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View
              style={[
                styles.emptyIcon,
                { backgroundColor: colors.muted, borderColor: colors.border },
              ]}
            >
              <Feather
                name="check-circle"
                size={28}
                color={colors.mutedForeground}
              />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              Nothing planned yet
            </Text>
            <Text
              style={[styles.emptyText, { color: colors.mutedForeground }]}
            >
              Tap the plus button to add your first task for today.
            </Text>
          </View>
        }
      />

      <Pressable
        onPress={() => {
          if (Platform.OS !== "web")
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setSheetOpen(true);
        }}
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: colors.primary,
            bottom: insets.bottom + 90 + webBottomInset,
            transform: [{ scale: pressed ? 0.95 : 1 }],
          },
        ]}
      >
        <Feather name="plus" size={26} color={colors.primaryForeground} />
      </Pressable>

      <AddTaskSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onSubmit={(input) => addTask({ ...input, dueDate: today })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    gap: 8,
    marginBottom: 16,
  },
  eyebrow: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    letterSpacing: 0.5,
  },
  greeting: {
    fontFamily: "Inter_700Bold",
    fontSize: 36,
    marginBottom: 12,
  },
  progressCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    gap: 14,
  },
  progressTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 36,
    lineHeight: 40,
  },
  progressDenom: {
    fontFamily: "Inter_500Medium",
    fontSize: 22,
  },
  progressLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    marginTop: 2,
  },
  percentBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  percentText: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  section: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 1.2,
    marginTop: 24,
    marginBottom: 8,
  },
  empty: {
    alignItems: "center",
    gap: 10,
    paddingTop: 60,
    paddingHorizontal: 30,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    marginBottom: 6,
  },
  emptyTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  fab: {
    position: "absolute",
    right: 22,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
});
