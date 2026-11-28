import * as React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";

export function TimelineScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Your growth timeline</Text>
        <Text style={styles.subtitle}>
          Private visual timeline — no streaks, no guilt, no comparison.
        </Text>
      </View>
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>🌱</Text>
        <Text style={styles.emptySubtitle}>Your journey starts with your first check-in.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  content: { paddingBottom: 40 },
  header: { marginBottom: 32 },
  title: { fontSize: 28, fontWeight: "800", marginBottom: 8 },
  subtitle: { fontSize: 16, color: "#6b7280", lineHeight: 24 },
  empty: { alignItems: "center", paddingVertical: 60 },
  emptyTitle: { fontSize: 48, marginBottom: 16 },
  emptySubtitle: { fontSize: 16, color: "#6b7280", textAlign: "center" },
});
