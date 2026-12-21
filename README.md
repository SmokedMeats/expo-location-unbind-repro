# expo-location: LocationTaskService stays bound after stopLocationUpdatesAsync (Android)

Blank `create-expo-app` (SDK 58, blank-typescript) plus `expo-location` and `expo-task-manager`. All code is in `App.tsx`.

## Steps

1. `npm install && npx expo run:android` (emulator or device).
2. Tap **Start location task** and allow location. The foreground notification appears.
3. Tap **Stop location task**. The notification goes away and `hasStartedLocationUpdatesAsync` is `false`.
4. Run `adb shell dumpsys activity services com.example.locationunbind`.

**Expected:** no `LocationTaskService` record.

**Actual (from reading the 58.0.24 source):** `expo.modules.location.services.LocationTaskService` stays listed, with the app's `BIND_AUTO_CREATE` connection still bound, because of the cause below.

## Cause

`LocationTaskConsumer.stopForegroundService()` calls `mService.stop()` when the service is connected, but never `releaseService()`, so the `BIND_AUTO_CREATE` connection is never unbound and `stopSelf()` cannot destroy the service.
