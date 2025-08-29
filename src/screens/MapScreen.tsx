import React from "react";
import { View, Text, Button, StyleSheet } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../App";

type Props = Partial<NativeStackScreenProps<RootStackParamList, "Map">>;

export default function MapScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Map / Travel</Text>
      <Button
        title="Back"
        onPress={() => navigation && navigation.goBack && navigation.goBack()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 24, marginBottom: 20 },
});
