import * as React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";

export function HomeScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Good to see you.</Text>
        <Text style={styles.subtitle}>
          Your private, student-only space for well-being.
        </Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick check-in</Text>
        <TouchableOpacity style={styles.card} activeOpacity={0.8}>
          <Text style={styles.cardTitle}>How are you feeling right now?</Text>
          <Text style={styles.cardSubtitle}>10 seconds • 100% private</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your circles</Text>
        <View style={styles.row} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  content: { paddingBottom: 40 },
  header: { marginBottom: 32 },
  title: { fontSize: 28, fontWeight: "800", marginBottom: 8 },
  subtitle: { fontSize: 16, color: "#6b7280" },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  card: {
    backgroundColor: "#f3f4f6",
    borderRadius: 16,
    padding: 16,
  },
  cardTitle: { fontSize: 16, fontWeight: "600", marginBottom: 4 },
  cardSubtitle: { fontSize: 14, color: "#6b7280" },
  row: { flexDirection: "row", gap: 12 },
});
