import * as Location from 'expo-location';
import { StatusBar } from 'expo-status-bar';
import * as TaskManager from 'expo-task-manager';
import { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';

const TASK = 'repro-location-task';

TaskManager.defineTask(TASK, async () => {
  // Nothing to do: the bug is in how the foreground service is stopped.
});

export default function App() {
  const [status, setStatus] = useState('idle');

  async function start() {
    const fg = await Location.requestForegroundPermissionsAsync();
    if (fg.status !== 'granted') return setStatus('foreground permission denied');
    await Location.startLocationUpdatesAsync(TASK, {
      accuracy: Location.Accuracy.Balanced,
      timeInterval: 1000,
      foregroundService: {
        notificationTitle: 'Repro',
        notificationBody: 'Location task running',
      },
    });
    setStatus('started');
  }

  async function stop() {
    await Location.stopLocationUpdatesAsync(TASK);
    const running = await Location.hasStartedLocationUpdatesAsync(TASK);
    setStatus(`stopped (hasStartedLocationUpdatesAsync = ${running}). Now run: adb shell dumpsys activity services com.example.locationunbind`);
  }

  return (
    <View style={styles.container}>
      <Button title="Start location task" onPress={start} />
      <View style={styles.gap} />
      <Button title="Stop location task" onPress={stop} />
      <Text style={styles.status}>{status}</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  gap: { height: 12 },
  status: { marginTop: 24, textAlign: 'center' },
});
