import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function WebFallback({
  message = "Feature not available on web",
}: {
  message?: string;
}) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Web Fallback</Text>
      <Text>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  title: { fontSize: 18, fontWeight: "600", marginBottom: 8 },
});
