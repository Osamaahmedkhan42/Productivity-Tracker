import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useFocus } from "@/contexts/FocusContext";
import { useTasks } from "@/contexts/TaskContext";
import { useColors } from "@/hooks/useColors";
import { formatHM, lastNDays, startOfDay } from "@/lib/dates";

export default function StatsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { tasks } = useTasks();
  const { sessions } = useFocus();

  const days = useMemo(() => lastNDays(7), []);

  const focusByDay = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of days) map.set(d.key, 0);
    for (const s of sessions) {
      const d = new Date(s.endedAt);
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      if (map.has(k)) map.set(k, (map.get(k) ?? 0) + s.durationSec);
    }
    return days.map((d) => ({ ...d, value: map.get(d.key) ?? 0 }));
  }, [days, sessions]);

  const tasksByDay = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of days) map.set(d.key, 0);
    for (const t of tasks) {
      if (!t.completed || !t.completedAt) continue;
      const d = new Date(t.completedAt);
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      if (map.has(k)) map.set(k, (map.get(k) ?? 0) + 1);
    }
    return days.map((d) => ({ ...d, value: map.get(d.key) ?? 0 }));
  }, [days, tasks]);

  const maxFocus = Math.max(60, ...focusByDay.map((d) => d.value));
  const maxTasks = Math.max(3, ...tasksByDay.map((d) => d.value));

  const weekFocus = focusByDay.reduce((s, d) => s + d.value, 0);
  const weekTasks = tasksByDay.reduce((s, d) => s + d.value, 0);

  const streak = useMemo(() => {
    let count = 0;
    let cursor = startOfDay(Date.now());
    while (true) {
      const next = cursor;
      const has = sessions.some((s) => {
        const sd = startOfDay(s.endedAt);
        return sd === next;
      });
      const hasTask = tasks.some((t) => {
        if (!t.completed || !t.completedAt) return false;
        return startOfDay(t.completedAt) === next;
      });
      if (has || hasTask) {
        count++;
        cursor -= 24 * 60 * 60 * 1000;
      } else {
        if (count === 0 && next === startOfDay(Date.now())) {
          cursor -= 24 * 60 * 60 * 1000;
          continue;
        }
        break;
      }
    }
    return count;
  }, [sessions, tasks]);

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + 16 + webTopInset,
          paddingBottom: insets.bottom + 140 + webBottomInset,
        }}
      >
        <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>
          Last 7 days
        </Text>
        <Text style={[styles.heading, { color: colors.foreground }]}>
          Insights
        </Text>

        <View style={styles.cardRow}>
          <View
            style={[
              styles.miniCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.miniIcon,
                { backgroundColor: colors.primary + "22" },
              ]}
            >
              <Feather name="zap" size={16} color={colors.primary} />
            </View>
            <Text style={[styles.miniValue, { color: colors.foreground }]}>
              {formatHM(weekFocus)}
            </Text>
            <Text style={[styles.miniLabel, { color: colors.mutedForeground }]}>
              focus time
            </Text>
          </View>
          <View
            style={[
              styles.miniCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.miniIcon,
                { backgroundColor: colors.accent + "44" },
              ]}
            >
              <Feather name="check" size={16} color={colors.accentForeground} />
            </View>
            <Text style={[styles.miniValue, { color: colors.foreground }]}>
              {weekTasks}
            </Text>
            <Text style={[styles.miniLabel, { color: colors.mutedForeground }]}>
              tasks done
            </Text>
          </View>
          <View
            style={[
              styles.miniCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.miniIcon,
                { backgroundColor: "#f59e0b22" },
              ]}
            >
              <Feather name="trending-up" size={16} color="#f59e0b" />
            </View>
            <Text style={[styles.miniValue, { color: colors.foreground }]}>
              {streak}
            </Text>
            <Text style={[styles.miniLabel, { color: colors.mutedForeground }]}>
              day streak
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.chartCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.chartHeader}>
            <Text style={[styles.chartTitle, { color: colors.foreground }]}>
              Focus minutes
            </Text>
            <Text style={[styles.chartSub, { color: colors.mutedForeground }]}>
              {formatHM(weekFocus)} this week
            </Text>
          </View>
          <View style={styles.chart}>
            {focusByDay.map((d) => {
              const h = d.value === 0 ? 4 : (d.value / maxFocus) * 140;
              const isToday = d.key === focusByDay[focusByDay.length - 1].key;
              return (
                <View key={d.key} style={styles.barCol}>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: h,
                          backgroundColor:
                            d.value === 0
                              ? colors.muted
                              : isToday
                                ? colors.primary
                                : colors.primary + "99",
                        },
                      ]}
                    />
                  </View>
                  <Text
                    style={[styles.barLabel, { color: colors.mutedForeground }]}
                  >
                    {d.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <View
          style={[
            styles.chartCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.chartHeader}>
            <Text style={[styles.chartTitle, { color: colors.foreground }]}>
              Tasks completed
            </Text>
            <Text style={[styles.chartSub, { color: colors.mutedForeground }]}>
              {weekTasks} this week
            </Text>
          </View>
          <View style={styles.chart}>
            {tasksByDay.map((d) => {
              const h = d.value === 0 ? 4 : (d.value / maxTasks) * 140;
              const isToday = d.key === tasksByDay[tasksByDay.length - 1].key;
              return (
                <View key={d.key} style={styles.barCol}>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: h,
                          backgroundColor:
                            d.value === 0
                              ? colors.muted
                              : isToday
                                ? colors.accent
                                : colors.accent + "AA",
                        },
                      ]}
                    />
                  </View>
                  <Text
                    style={[styles.barLabel, { color: colors.mutedForeground }]}
                  >
                    {d.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {weekFocus === 0 && weekTasks === 0 ? (
          <View
            style={[
              styles.emptyHint,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Feather
              name="bar-chart-2"
              size={20}
              color={colors.mutedForeground}
            />
            <Text
              style={[styles.emptyHintText, { color: colors.mutedForeground }]}
            >
              Complete a task or finish a focus session to see your weekly
              progress here.
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  eyebrow: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    letterSpacing: 0.5,
  },
  heading: {
    fontFamily: "Inter_700Bold",
    fontSize: 36,
    marginBottom: 16,
  },
  cardRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  miniCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    gap: 8,
  },
  miniIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  miniValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
  },
  miniLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
  },
  chartCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    gap: 16,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  chartTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  chartSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 180,
    gap: 8,
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 8,
  },
  barTrack: {
    height: 140,
    width: "100%",
    justifyContent: "flex-end",
  },
  bar: {
    width: "100%",
    borderRadius: 8,
    minHeight: 4,
  },
  barLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
  emptyHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  emptyHintText: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    lineHeight: 18,
  },
});
