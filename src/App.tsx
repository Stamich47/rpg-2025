import React, { useState } from "react";
import { Platform, View, Button } from "react-native";
import HomeScreen from "./screens/HomeScreen";
import MapScreen from "./screens/MapScreen";
import CameraTest from "./screens/CameraTest";
import PedometerStub from "./screens/PedometerStub";

export type RootStackParamList = {
  Home: undefined;
  Map: undefined;
  CameraTest: undefined;
  PedometerStub: undefined;
};

// Stack is created at runtime on native platforms to avoid importing navigation on web

export default function App() {
  // Web: avoid using react-navigation/native stack which can cause invalid element
  // errors in some setups. Use a tiny local router for browser testing.
  if (Platform.OS === "web") {
    const [route, setRoute] = useState<
      "Home" | "Map" | "CameraTest" | "PedometerStub"
    >("Home");
    return (
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: "row", padding: 8, gap: 8 }}>
          <Button title="Home" onPress={() => setRoute("Home")} />
          <Button title="Map" onPress={() => setRoute("Map")} />
          <Button title="Camera" onPress={() => setRoute("CameraTest")} />
          <Button title="Pedometer" onPress={() => setRoute("PedometerStub")} />
        </View>
        <View style={{ flex: 1 }}>
          {route === "Home" && <HomeScreen navigation={undefined as any} />}
          {route === "Map" && <MapScreen navigation={undefined as any} />}
          {route === "CameraTest" && <CameraTest />}
          {route === "PedometerStub" && <PedometerStub />}
        </View>
      </View>
    );
  }

  // Native: require navigation modules at runtime to avoid importing them on web
  const { NavigationContainer } = require("@react-navigation/native");
  const {
    createNativeStackNavigator,
  } = require("@react-navigation/native-stack");
  const Stack = createNativeStackNavigator();

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Map" component={MapScreen} />
        <Stack.Screen name="CameraTest" component={CameraTest} />
        <Stack.Screen name="PedometerStub" component={PedometerStub} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
