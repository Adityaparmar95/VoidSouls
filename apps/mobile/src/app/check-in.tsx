import * as React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";

interface MoodDescriptor {
  id: string;
  label: string;
  color: string;
}

const MOODS: MoodDescriptor[] = [
  { id: "grounded", label: "Grounded", color: "#10b981" },
  { id: "hopeful", label: "Hopeful", color: "#f59e0b" },
  { id: "calm", label: "Calm", color: "#06b6d4" },
  { id: "restless", label: "Restless", color: "#94a3b8" },
  { id: "drained", label: "Drained", color: "#8b5cf6" },
  { id: "overwhelmed", label: "Overwhelmed", color: "#f43f5e" },
];

export function CheckInScreen() {
  const [selected, setSelected] = React.useState<string | null>(null);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>How are you feeling right now?</Text>
        <Text style={styles.subtitle}>
          This is 100% private. No one can see this unless you choose to share it.
        </Text>
      </View>
      <View style={styles.moodGrid}>
        {MOODS.map((mood) => (
          <TouchableOpacity
            key={mood.id}
            style={[
              styles.moodChip,
              selected === mood.id
                ? { borderColor: mood.color, backgroundColor: mood.color + "15" }
                : {},
            ]}
            onPress={() => setSelected(selected === mood.id ? null : mood.id)}
          >
            <Text style={[styles.moodLabel, { color: selected === mood.id ? mood.color : "#6b7280" }]}>
              {mood.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      {selected && (
        <TouchableOpacity style={styles.saveButton} activeOpacity={0.8}>
          <Text style={styles.saveButtonText}>Save check-in</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  content: { paddingBottom: 40 },
  header: { marginBottom: 32 },
  title: { fontSize: 28, fontWeight: "800", marginBottom: 8 },
  subtitle: { fontSize: 16, color: "#6b7280", lineHeight: 24 },
  moodGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 32,
  },
  moodChip: {
    flex: 1,
    minWidth: "48%",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    alignItems: "center",
  },
  moodLabel: { fontSize: 14, fontWeight: "600", textAlign: "center" },
  saveButton: {
    backgroundColor: "#06b6d4",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginTop: 8,
  },
  saveButtonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
