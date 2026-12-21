# expo-location: LocationTaskService stays bound after stopLocationUpdatesAsync (Android)

Blank `create-expo-app` (SDK 58, blank-typescript) plus `expo-location` and `expo-task-manager`. All code is in `App.tsx`.

## Steps

1. `npm install && npx expo run:android` (emulator or device).
2. Tap **Start location task** and allow location. The foreground notification appears.
3. Tap **Stop location task**. The notification goes away and `hasStartedLocationUpdatesAsync` is `false`.
4. Run `adb shell dumpsys activity services com.example.locationunbind`.

**Expected:** no `LocationTaskService` record.

**Actual (checked on a Redroid Android phone image, app targetSdk 36):** after Stop, `hasStartedLocationUpdatesAsync` is `false`, `startRequested=false` and the service is no longer foreground, but `LocationTaskService` is still in the active services list with the same app binding (`hasBound=true`, `ConnectionRecord ... flags=0x1` = `BIND_AUTO_CREATE`). The service stays alive.

`dumpsys` after Stop (trimmed):

```
* ServiceRecord{... com.example.locationunbind/expo.modules.location.services.LocationTaskService}
  startRequested=false callStart=false
  Bindings:
  * IntentBindRecord{...}:
    requested=true received=true hasBound=true
  Connection bindings:
    ConnectionRecord{... com.example.locationunbind/expo.modules.location.services.LocationTaskService:@1fb1bcb flags=0x1}
```

## Cause

`LocationTaskConsumer.stopForegroundService()` calls `mService.stop()` when the service is connected, but never `releaseService()`, so the `BIND_AUTO_CREATE` connection is never unbound and `stopSelf()` cannot destroy the service.
