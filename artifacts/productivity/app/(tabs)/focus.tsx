import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useFocus } from "@/contexts/FocusContext";
import { useColors } from "@/hooks/useColors";
import { formatHM, formatMMSS, startOfDay } from "@/lib/dates";

const DURATIONS = [
  { label: "15", minutes: 15 },
  { label: "25", minutes: 25 },
  { label: "45", minutes: 45 },
  { label: "60", minutes: 60 },
];

export default function FocusScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { sessions, logSession } = useFocus();

  const [targetMin, setTargetMin] = useState(25);
  const [running, setRunning] = useState(false);
  const [remainingSec, setRemainingSec] = useState(25 * 60);
  const startedAtRef = useRef<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) setRemainingSec(targetMin * 60);
  }, [targetMin, running]);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
      return;
    }
    intervalRef.current = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          finishSession(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const start = () => {
    if (Platform.OS !== "web")
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    startedAtRef.current = Date.now();
    setRemainingSec(targetMin * 60);
    setRunning(true);
  };

  const cancel = () => {
    if (Platform.OS !== "web")
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setRunning(false);
    startedAtRef.current = null;
    setRemainingSec(targetMin * 60);
  };

  const finishSession = (auto: boolean) => {
    const startedAt = startedAtRef.current ?? Date.now();
    const endedAt = Date.now();
    const totalTarget = targetMin * 60;
    const actual = auto
      ? totalTarget
      : Math.min(totalTarget, Math.round((endedAt - startedAt) / 1000));
    if (actual >= 30) {
      logSession({
        startedAt,
        endedAt,
        durationSec: actual,
      });
    }
    if (Platform.OS !== "web")
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setRunning(false);
    startedAtRef.current = null;
    setRemainingSec(targetMin * 60);
  };

  const totalSec = targetMin * 60;
  const progress = running ? 1 - remainingSec / totalSec : 0;

  const todayTotal = useMemo(() => {
    const start = startOfDay(Date.now());
    return sessions
      .filter((s) => s.endedAt >= start)
      .reduce((sum, s) => sum + s.durationSec, 0);
  }, [sessions]);

  const recent = sessions.slice(0, 5);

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
          Deep work
        </Text>
        <Text style={[styles.heading, { color: colors.foreground }]}>
          Focus
        </Text>

        <View
          style={[
            styles.timerCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.dial,
              { borderColor: colors.border, backgroundColor: colors.background },
            ]}
          >
            <View
              style={[
                styles.dialFill,
                {
                  backgroundColor: colors.primary,
                  height: `${progress * 100}%`,
                  opacity: running ? 0.18 : 0.08,
                },
              ]}
            />
            <View style={styles.dialInner}>
              <Text style={[styles.timerText, { color: colors.foreground }]}>
                {formatMMSS(running ? remainingSec : targetMin * 60)}
              </Text>
              <Text
                style={[styles.timerHint, { color: colors.mutedForeground }]}
              >
                {running ? "stay focused" : `${targetMin} min session`}
              </Text>
            </View>
          </View>

          {!running ? (
            <View style={styles.durationRow}>
              {DURATIONS.map((d) => {
                const active = targetMin === d.minutes;
                return (
                  <Pressable
                    key={d.minutes}
                    onPress={() => setTargetMin(d.minutes)}
                    style={[
                      styles.durationChip,
                      {
                        backgroundColor: active
                          ? colors.foreground
                          : colors.background,
                        borderColor: active ? colors.foreground : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.durationLabel,
                        {
                          color: active ? colors.background : colors.foreground,
                        },
                      ]}
                    >
                      {d.label}m
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          <View style={styles.actions}>
            {!running ? (
              <Pressable
                onPress={start}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  {
                    backgroundColor: colors.primary,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Feather
                  name="play"
                  size={18}
                  color={colors.primaryForeground}
                />
                <Text
                  style={[
                    styles.primaryBtnText,
                    { color: colors.primaryForeground },
                  ]}
                >
                  Start session
                </Text>
              </Pressable>
            ) : (
              <View style={styles.runningBtns}>
                <Pressable
                  onPress={cancel}
                  style={({ pressed }) => [
                    styles.secondaryBtn,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.background,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Feather name="x" size={18} color={colors.foreground} />
                  <Text
                    style={[styles.secondaryBtnText, { color: colors.foreground }]}
                  >
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => finishSession(false)}
                  style={({ pressed }) => [
                    styles.primaryBtn,
                    {
                      backgroundColor: colors.primary,
                      opacity: pressed ? 0.85 : 1,
                      flex: 1,
                    },
                  ]}
                >
                  <Feather
                    name="check"
                    size={18}
                    color={colors.primaryForeground}
                  />
                  <Text
                    style={[
                      styles.primaryBtnText,
                      { color: colors.primaryForeground },
                    ]}
                  >
                    Finish early
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>

        <View
          style={[
            styles.statRow,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {formatHM(todayTotal)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              focused today
            </Text>
          </View>
          <View
            style={[styles.statDivider, { backgroundColor: colors.border }]}
          />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {sessions.filter((s) => s.endedAt >= startOfDay(Date.now())).length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              sessions today
            </Text>
          </View>
        </View>

        <Text style={[styles.section, { color: colors.mutedForeground }]}>
          RECENT SESSIONS
        </Text>

        {recent.length === 0 ? (
          <View
            style={[
              styles.emptyRecent,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Feather
              name="clock"
              size={20}
              color={colors.mutedForeground}
            />
            <Text
              style={[styles.emptyRecentText, { color: colors.mutedForeground }]}
            >
              Your finished sessions will show up here.
            </Text>
          </View>
        ) : (
          <View style={{ gap: 8 }}>
            {recent.map((s) => {
              const d = new Date(s.endedAt);
              return (
                <View
                  key={s.id}
                  style={[
                    styles.sessionRow,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <View
                    style={[
                      styles.sessionIcon,
                      { backgroundColor: colors.muted },
                    ]}
                  >
                    <Feather
                      name="zap"
                      size={16}
                      color={colors.foreground}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[styles.sessionTitle, { color: colors.foreground }]}
                    >
                      {formatHM(s.durationSec)} session
                    </Text>
                    <Text
                      style={[
                        styles.sessionSub,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      {d.toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}{" "}
                      ·{" "}
                      {d.toLocaleTimeString(undefined, {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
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
  timerCard: {
    borderWidth: 1,
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    gap: 20,
  },
  dial: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 2,
    overflow: "hidden",
    justifyContent: "flex-end",
    position: "relative",
  },
  dialFill: {
    width: "100%",
    position: "absolute",
    bottom: 0,
    left: 0,
  },
  dialInner: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  timerText: {
    fontFamily: "Inter_700Bold",
    fontSize: 56,
    fontVariant: ["tabular-nums"],
  },
  timerHint: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  durationRow: {
    flexDirection: "row",
    gap: 8,
    width: "100%",
  },
  durationChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  durationLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  actions: {
    width: "100%",
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
  },
  primaryBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  runningBtns: {
    flexDirection: "row",
    gap: 8,
  },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 16,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  statRow: {
    marginTop: 16,
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    alignItems: "center",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
  },
  statLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
  statDivider: {
    width: 1,
    alignSelf: "stretch",
    marginHorizontal: 8,
  },
  section: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 1.2,
    marginTop: 28,
    marginBottom: 10,
  },
  emptyRecent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  emptyRecentText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    flex: 1,
  },
  sessionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  sessionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  sessionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  sessionSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 2,
  },
});
