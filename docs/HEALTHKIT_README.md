HealthKit integration (disabled)

The Apple Watch / HealthKit integration has been moved to `src/utils/HealthKitIntegration.ts` and temporarily disabled in the UI.

When you're ready to restore HealthKit functionality (you will need a paid Apple Developer account or to be on a paid team):

1. Ensure your Apple Developer account has HealthKit enabled for your App ID.
2. On a Mac, run:
   - `npx expo prebuild --platform ios`
   - `cd ios && pod install`
   - Open `ios/*.xcworkspace` in Xcode and enable the HealthKit capability in Signing & Capabilities.
3. Re-enable the HealthKit logic in `src/screens/PedometerStub.tsx` by restoring the effect that calls `startHealthKitPolling` from `src/utils/HealthKitIntegration.ts`.
4. Build a development client (EAS or Xcode) that includes the HealthKit entitlement.

Notes:

- EAS cloud builds require an Apple Developer Program membership to manage entitlements and provisioning profiles.
- For local quick testing, a Mac + Xcode with a paid account or team access is needed to include HealthKit.
