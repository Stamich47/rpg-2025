// Lightweight holder for HealthKit integration logic so it can be moved out of
// the screen and restored later. The functions intentionally mirror the
// original behavior but keep a small, testable API.

type NullableDateRef = { current: Date | null };
type NullableNumberRef = { current: number };

export async function startHealthKitPolling(opts: {
  healthBaselineRef: NullableDateRef;
  healthPrevTotalRef: NullableNumberRef;
  setHealthAvailable: (v: boolean) => void;
  setHealthError: (s: string | null) => void;
  setLastHealthSteps: (n: number | null) => void;
  setSteps: (updater: (n: number) => number) => void;
}): Promise<number | null> {
  const {
    healthBaselineRef,
    healthPrevTotalRef,
    setHealthAvailable,
    setHealthError,
    setLastHealthSteps,
    setSteps,
  } = opts;

  try {
    // dynamic import to avoid bundling native module on platforms that don't have it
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

    return await new Promise<number | null>((resolve) => {
      AppleHealthKit.initHealthKit(permissions, (err: any) => {
        if (err) {
          setHealthAvailable(false);
          setHealthError(String(err));
          resolve(null);
          return;
        }

        setHealthAvailable(true);

        // initialize baseline
        healthBaselineRef.current = new Date();
        healthPrevTotalRef.current = 0;

        const POLL_MS = 5000;
        const id = setInterval(async () => {
          try {
            const start = healthBaselineRef.current ?? new Date();
            const end = new Date();
            AppleHealthKit.getStepCount(
              {
                startDate: start.toISOString(),
                endDate: end.toISOString(),
              },
              (err2: any, result: any) => {
                if (err2) {
                  setHealthError(String(err2));
                  return;
                }
                const cumulative = result?.value ?? result?.steps ?? 0;
                const delta = cumulative - (healthPrevTotalRef.current ?? 0);
                setLastHealthSteps(delta);
                setHealthError(null);
                if (delta > 0) {
                  setSteps((s) => s + delta);
                }
                healthPrevTotalRef.current = cumulative;
              }
            );
          } catch (e) {
            setHealthError(String(e));
          }
        }, POLL_MS) as unknown as number;

        resolve(id);
      });
    });
  } catch (e) {
    setHealthAvailable(false);
    setHealthError(String(e));
    return null;
  }
}

export function stopHealthKitPolling(id: number | null) {
  try {
    if (id != null) {
      clearInterval(id as any);
    }
  } catch (e) {
    // ignore
  }
}
