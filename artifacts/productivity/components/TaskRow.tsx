import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import type { Task } from "@/contexts/TaskContext";

interface Props {
  task: Task;
  onToggle: (id: string) => void;
  onLongPress: (id: string) => void;
}

const priorityDot: Record<Task["priority"], string> = {
  low: "#94a3b8",
  med: "#f59e0b",
  high: "#ef4444",
};

export function TaskRow({ task, onToggle, onLongPress }: Props) {
  const colors = useColors();

  const handleToggle = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(
        task.completed
          ? Haptics.ImpactFeedbackStyle.Light
          : Haptics.ImpactFeedbackStyle.Medium,
      );
    }
    onToggle(task.id);
  };

  return (
    <Pressable
      onPress={handleToggle}
      onLongPress={() => onLongPress(task.id)}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.checkbox,
          {
            borderColor: task.completed ? colors.primary : colors.border,
            backgroundColor: task.completed ? colors.primary : "transparent",
          },
        ]}
      >
        {task.completed && (
          <Feather name="check" size={14} color={colors.primaryForeground} />
        )}
      </View>

      <View style={styles.body}>
        <Text
          numberOfLines={2}
          style={[
            styles.title,
            {
              color: colors.foreground,
              textDecorationLine: task.completed ? "line-through" : "none",
              opacity: task.completed ? 0.5 : 1,
            },
          ]}
        >
          {task.title}
        </Text>
        {task.notes ? (
          <Text
            numberOfLines={1}
            style={[styles.notes, { color: colors.mutedForeground }]}
          >
            {task.notes}
          </Text>
        ) : null}
      </View>

      <View
        style={[styles.dot, { backgroundColor: priorityDot[task.priority] }]}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
  notes: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
