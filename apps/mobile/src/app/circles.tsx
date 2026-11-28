import * as React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from "react-native";

const CIRCLES = [
  { name: "First-Year Adjustment", members: 342, joined: false },
  { name: "Imposter Syndrome in STEM", members: 218, joined: true },
  { name: "Creative Outlets", members: 156, joined: false },
  { name: "Homesickness", members: 89, joined: false },
];

export function CirclesScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Interest circles</Text>
        <Text style={styles.subtitle}>Low-pressure community belonging</Text>
      </View>
      {CIRCLES.map((circle) => (
        <View key={circle.name} style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{circle.name}</Text>
            <Text style={styles.circleAction}>
              {circle.joined ? "Joined" : "Join circle"}
            </Text>
          </View>
          <Text style={styles.cardSubtitle}>
            {circle.members} members • Student-led
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  content: { paddingBottom: 40 },
  header: { marginBottom: 32 },
  title: { fontSize: 28, fontWeight: "800", marginBottom: 8 },
  subtitle: { fontSize: 16, color: "#6b7280" },
  card: {
    backgroundColor: "#f3f4f6",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  cardTitle: { fontSize: 16, fontWeight: "700" },
  circleAction: { fontSize: 14, fontWeight: "600", color: "#06b6d4" },
  cardSubtitle: { fontSize: 14, color: "#6b7280" },
});
