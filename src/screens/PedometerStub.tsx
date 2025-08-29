import React, { useEffect, useRef, useState } from "react";
import { View, Text, Button, Platform, Alert } from "react-native";
import WebFallback from "../components/WebFallback";

// Approximate stride length in feet (average adult). miles = (steps * strideFeet) / 5280
const STRIDE_FEET = 2.5;
const TARGET_MILES = 0.1;

export default function PedometerStub() {
  const [steps, setSteps] = useState(0);
  const [notified, setNotified] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [lastPollSteps, setLastPollSteps] = useState<number | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [useWatch, setUseWatch] = useState(false);
  const [healthAvailable, setHealthAvailable] = useState<boolean | null>(null);
  const [lastHealthSteps, setLastHealthSteps] = useState<number | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const subRef = useRef<any>(null);
  const lastCountRef = useRef<number | null>(null);
  const baselineStartRef = useRef<Date | null>(null);
  const prevTotalRef = useRef<number>(0);
  const healthIntervalRef = useRef<any>(null);
  const healthPrevTotalRef = useRef<number>(0);
  const healthBaselineRef = useRef<Date | null>(null);

  // Convert steps -> miles
  const miles = (steps * STRIDE_FEET) / 5280;

  useEffect(() => {
    // If target reached and not yet notified, show alert
    if (!notified && miles >= TARGET_MILES) {
      setNotified(true);
      Alert.alert(
        "Milestone reached",
        `You walked ${TARGET_MILES} miles (≈${Math.round(steps)} steps)!`
      );
    }
  }, [miles, notified, steps]);

  // Mobile: use expo-sensors Pedometer if available
  useEffect(() => {
    // If using Apple Watch (HealthKit) we skip the device pedometer polling
    if (Platform.OS === "web" || useWatch) return;

    let mounted = true;
    let intervalId: any = null;
    (async () => {
      try {
        const { Pedometer } = await import("expo-sensors");
        const available = await Pedometer.isAvailableAsync();
        if (!mounted) return;
        setAvailable(!!available);
        if (!available) return;

        // Use cumulative polling from a fixed baseline. On mount we set a
        // baselineStart and on each poll we ask for steps between baselineStart
        // and now, then subtract the previous cumulative total to get the delta.
        // This avoids missed writes between short windows.
        const POLL_MS = 2000; // poll every 2s

        baselineStartRef.current = new Date();
        prevTotalRef.current = 0;

        // If user reset, we'll update these refs (Reset handler below clears them)
        intervalId = setInterval(async () => {
          try {
            const now = new Date();
            const start = baselineStartRef.current ?? new Date();
            const end = now;
            const result = await Pedometer.getStepCountAsync(start, end);
            const cumulative = result?.steps ?? 0;
            const delta = cumulative - (prevTotalRef.current ?? 0);
            setLastPollSteps(delta);
            setLastError(null);
            if (delta > 0) {
              setSteps((s) => s + delta);
            }
            prevTotalRef.current = cumulative;
          } catch (e) {
            console.warn("Pedometer polling error", e);
            setLastError(String(e));
          }
        }, POLL_MS);
        subRef.current = intervalId;
      } catch (e) {
        console.warn("Pedometer not available", e);
      }
    })();

    return () => {
      mounted = false;
      try {
        if (intervalId) clearInterval(intervalId);
      } catch (e) {
        // ignore
      }
    };
  }, [useWatch]);

  // HealthKit (Apple Watch) polling — enabled when useWatch === true on iOS
  useEffect(() => {
    if (!useWatch) return;
    if (Platform.OS !== "ios") {
      setHealthAvailable(false);
      setHealthError("HealthKit only available on iOS");
      return;
    }

    let mounted = true;
    (async () => {
      try {
        const HealthModule: any = await import("react-native-health");
        const AppleHealthKit = HealthModule.default || HealthModule;
        const permissions = {
          permissions: {
            read: [
              AppleHealthKit.Constants.Permissions.Steps,
              AppleHealthKit.Constants.Permissions.DistanceWalkingRunning,
            ],
            write: [],
          },
        };

        AppleHealthKit.initHealthKit(permissions, (err: any) => {
          if (!mounted) return;
          if (err) {
            setHealthAvailable(false);
            setHealthError(String(err));
            return;
          }
          setHealthAvailable(true);

          // initialize baseline
          healthBaselineRef.current = new Date();
          healthPrevTotalRef.current = 0;

          const POLL_MS = 5000;
          healthIntervalRef.current = setInterval(async () => {
            try {
              const start = healthBaselineRef.current ?? new Date();
              const end = new Date();
              // react-native-health API uses getStepCount
              await new Promise<void>((resolve) => {
                AppleHealthKit.getStepCount(
                  {
                    startDate: start.toISOString(),
                    endDate: end.toISOString(),
                  },
                  (err2: any, result: any) => {
                    if (err2) {
                      setHealthError(String(err2));
                      resolve();
                      return;
                    }
                    const cumulative = result?.value ?? result?.steps ?? 0;
                    const delta =
                      cumulative - (healthPrevTotalRef.current ?? 0);
                    setLastHealthSteps(delta);
                    setHealthError(null);
                    if (delta > 0) {
                      // when using watch, show HealthKit steps as the canonical count
                      setSteps((s) => s + delta);
                    }
                    healthPrevTotalRef.current = cumulative;
                    resolve();
                  }
                );
              });
            } catch (e) {
              setHealthError(String(e));
            }
          }, POLL_MS);
        });
      } catch (e) {
        setHealthAvailable(false);
        setHealthError(String(e));
      }
    })();

    return () => {
      mounted = false;
      try {
        if (healthIntervalRef.current) clearInterval(healthIntervalRef.current);
      } catch (e) {}
      healthIntervalRef.current = null;
    };
  }, [useWatch]);

  if (Platform.OS === "web") {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontSize: 18, marginBottom: 10 }}>
          Pedometer (Web Stub)
        </Text>
        <Text style={{ marginBottom: 10 }}>Simulated steps: {steps}</Text>
        <Text style={{ marginBottom: 10 }}>
          Distance: {miles.toFixed(3)} miles
        </Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Button
            title="+100"
            onPress={() => {
              setSteps((s) => s + 100);
              setNotified(false);
            }}
          />
          <Button
            title="+1000"
            onPress={() => {
              setSteps((s) => s + 1000);
              setNotified(false);
            }}
          />
          <Button
            title="Reset"
            onPress={() => {
              setSteps(0);
              setNotified(false);
              lastCountRef.current = null;
              // reset baseline for cumulative polling
              baselineStartRef.current = new Date();
              prevTotalRef.current = 0;
            }}
          />
        </View>
      </View>
    );
  }

  // Mobile fallback (if Pedometer not available, show message)
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <Text style={{ fontSize: 18, marginBottom: 10 }}>Pedometer (Mobile)</Text>
      <Text style={{ marginBottom: 6 }}>
        Available:{" "}
        {available === null ? "checking..." : available ? "yes" : "no"}
      </Text>
      <Text style={{ marginBottom: 6 }}>Steps: {steps}</Text>
      <Text style={{ marginBottom: 10 }}>
        Distance: {miles.toFixed(3)} miles
      </Text>
      <Text style={{ marginBottom: 6, color: "gray" }}>
        Last poll steps: {lastPollSteps ?? "-"}
      </Text>
      {lastError ? (
        <Text style={{ color: "red", marginBottom: 6 }}>
          Error: {lastError}
        </Text>
      ) : null}
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Button
          title={useWatch ? "Using Apple Watch: ON" : "Use Apple Watch"}
          onPress={() => {
            if (!useWatch) {
              // enabling watch mode: set baseline so we only count new steps
              healthBaselineRef.current = new Date();
              healthPrevTotalRef.current = 0;
              setLastHealthSteps(null);
              setHealthError(null);
            }
            setUseWatch((v) => !v);
          }}
        />

        <Button
          title="Reset"
          onPress={() => {
            setSteps(0);
            setNotified(false);
            lastCountRef.current = null;
            // reset baseline for cumulative polling
            baselineStartRef.current = new Date();
            prevTotalRef.current = 0;
            // reset health baseline too
            healthBaselineRef.current = new Date();
            healthPrevTotalRef.current = 0;
            setLastHealthSteps(null);
            setHealthError(null);
          }}
        />
      </View>
      <Text
        style={{
          marginTop: 12,
          color: "gray",
          fontSize: 12,
          textAlign: "center",
        }}
      >
        If your device supports the pedometer, steps will be tracked
        automatically. For testing you can reset and walk until the milestone is
        reached.
      </Text>
      <View style={{ marginTop: 12, alignItems: "center" }}>
        <Text style={{ fontSize: 14, fontWeight: "600", marginBottom: 6 }}>
          Apple Watch / HealthKit status
        </Text>
        <Text>Use Watch: {useWatch ? "ON" : "OFF"}</Text>
        <Text>
          Health available:{" "}
          {healthAvailable === null ? "?" : healthAvailable ? "yes" : "no"}
        </Text>
        <Text>Last Health delta: {lastHealthSteps ?? "-"}</Text>
        {healthError ? (
          <Text style={{ color: "red" }}>{healthError}</Text>
        ) : null}
        <Text
          style={{
            color: "gray",
            marginTop: 6,
            fontSize: 12,
            textAlign: "center",
          }}
        >
          When using Apple Watch mode, leave the app open while you walk; only
          steps recorded after enabling will be counted.
        </Text>
      </View>
    </View>
  );
}
