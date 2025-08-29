import React from "react";
import { View, Text, Platform } from "react-native";
import WebFallback from "../components/WebFallback";

export default function CameraTest() {
  if (Platform.OS === "web") {
    return (
      <WebFallback message="Use the file input below to upload an image from your laptop." />
    );
  }

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Text>Mobile Camera placeholder (expo-camera)</Text>
    </View>
  );
}
