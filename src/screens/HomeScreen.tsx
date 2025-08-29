import React from "react";
import { View, Text, Button, StyleSheet } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../App";

type Props = Partial<NativeStackScreenProps<RootStackParamList, "Home">>;

export default function HomeScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Real-World RPG</Text>
      <Button
        title="Go to Map"
        onPress={() => navigation && navigation.navigate("Map")}
      />
      <View style={{ height: 12 }} />
      <Button
        title="Camera Test"
        onPress={() => navigation && navigation.navigate("CameraTest" as any)}
      />
      <View style={{ height: 12 }} />
      <Button
        title="Pedometer Stub"
        onPress={() =>
          navigation && navigation.navigate("PedometerStub" as any)
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 24, marginBottom: 20 },
});
