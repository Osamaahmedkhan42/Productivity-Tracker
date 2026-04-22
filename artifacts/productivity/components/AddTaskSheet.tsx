import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import type { Priority } from "@/contexts/TaskContext";

interface Props {
  visible: boolean;
  onClose: () => void;
  onSubmit: (input: { title: string; notes?: string; priority: Priority }) => void;
}

const PRIORITIES: { key: Priority; label: string; color: string }[] = [
  { key: "low", label: "Low", color: "#94a3b8" },
  { key: "med", label: "Medium", color: "#f59e0b" },
  { key: "high", label: "High", color: "#ef4444" },
];

export function AddTaskSheet({ visible, onClose, onSubmit }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [priority, setPriority] = useState<Priority>("med");

  const reset = () => {
    setTitle("");
    setNotes("");
    setPriority("med");
  };

  const handleSubmit = () => {
    if (!title.trim()) return;
    onSubmit({ title, notes: notes || undefined, priority });
    reset();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <Pressable
        style={styles.backdrop}
        onPress={() => {
          reset();
          onClose();
        }}
      />
      <KeyboardAvoidingView behavior="padding" style={styles.kavWrap}>
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              paddingBottom: 16 + insets.bottom,
            },
          ]}
        >
          <View style={styles.handle} />

          <Text style={[styles.heading, { color: colors.foreground }]}>
            New task
          </Text>

          <TextInput
            placeholder="What needs to get done?"
            placeholderTextColor={colors.mutedForeground}
            value={title}
            onChangeText={setTitle}
            autoFocus
            style={[
              styles.titleInput,
              {
                color: colors.foreground,
                backgroundColor: colors.background,
                borderColor: colors.border,
              },
            ]}
          />

          <TextInput
            placeholder="Notes (optional)"
            placeholderTextColor={colors.mutedForeground}
            value={notes}
            onChangeText={setNotes}
            multiline
            style={[
              styles.notesInput,
              {
                color: colors.foreground,
                backgroundColor: colors.background,
                borderColor: colors.border,
              },
            ]}
          />

          <View style={styles.priorityRow}>
            {PRIORITIES.map((p) => {
              const active = priority === p.key;
              return (
                <Pressable
                  key={p.key}
                  onPress={() => setPriority(p.key)}
                  style={[
                    styles.priorityChip,
                    {
                      backgroundColor: active ? p.color : colors.background,
                      borderColor: active ? p.color : colors.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.priorityDot,
                      { backgroundColor: active ? "#fff" : p.color },
                    ]}
                  />
                  <Text
                    style={[
                      styles.priorityLabel,
                      { color: active ? "#fff" : colors.foreground },
                    ]}
                  >
                    {p.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={handleSubmit}
            disabled={!title.trim()}
            style={({ pressed }) => [
              styles.submit,
              {
                backgroundColor: colors.primary,
                opacity: !title.trim() ? 0.4 : pressed ? 0.85 : 1,
              },
            ]}
          >
            <Feather
              name="arrow-up"
              size={18}
              color={colors.primaryForeground}
            />
            <Text style={[styles.submitText, { color: colors.primaryForeground }]}>
              Add task
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  kavWrap: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 14,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(127,127,127,0.3)",
    marginBottom: 8,
  },
  heading: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
  },
  titleInput: {
    fontFamily: "Inter_500Medium",
    fontSize: 17,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  notesInput: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 70,
    textAlignVertical: "top",
  },
  priorityRow: {
    flexDirection: "row",
    gap: 8,
  },
  priorityChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  priorityLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  submit: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 4,
  },
  submitText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
});
