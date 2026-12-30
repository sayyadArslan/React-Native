import { CameraView, useCameraPermissions } from 'expo-camera';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { ResultSheet } from '../components/result-sheet';
import { ScanFrame } from '../components/scan-frame';
import { useAppTheme } from '../hooks/use-app-theme';
import { addScan, Scan } from '../hooks/use-history';

export default function ScanScreen() {
  const { c } = useAppTheme();
  const [permission, request] = useCameraPermissions();
  const [focused, setFocused] = useState(false);
  const [torch, setTorch] = useState(false);
  const [result, setResult] = useState<Scan | null>(null);
  const locked = useRef(false);
  useFocusEffect(useCallback(() => {
    setFocused(true);
    return () => { setFocused(false); setTorch(false); };
  }, []));

  if (!permission) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (!permission.granted)
    return (
      <View style={[s.center, { backgroundColor: c.bg }]}>
        <Text style={[s.info, { color: c.text }]}>Allow camera access to scan QR codes and barcodes.</Text>
        <Pressable style={[s.btn, { backgroundColor: c.accent }]} onPress={() => (permission.canAskAgain ? request() : Linking.openSettings())}>
          <Text style={s.white}>{permission.canAskAgain ? 'Continue' : 'Open settings'}</Text>
        </Pressable>
      </View>
    );

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      {focused && (
        <CameraView
          style={StyleSheet.absoluteFill}
          enableTorch={torch}
          barcodeScannerSettings={{ barcodeTypes: ['qr', 'ean13', 'ean8', 'upc_a', 'code128', 'code39'] }}
          onBarcodeScanned={result ? undefined : async ({ data, raw, type }) => {
            if (locked.current) return;
            locked.current = true;
            const value = raw || data;
            const item = await addScan(value, type).catch(() => ({ id: '0', data: value, type, time: Date.now() }));
            setResult(item);
          }}
        />
      )}
      <View style={s.center}>
        <ScanFrame color={c.accent} />
        <Text style={[s.info, s.white]}>Place the code inside the frame</Text>
        <Pressable style={[s.btn, { backgroundColor: '#0009' }]} onPress={() => setTorch(!torch)}>
          <Text style={s.white}>{torch ? 'Turn flash off' : 'Turn flash on'}</Text>
        </Pressable>
      </View>
      <ResultSheet scan={result} onClose={() => { setResult(null); setTimeout(() => (locked.current = false), 1200); }} />
    </View>
  );
}
const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 24 },
  info: { textAlign: 'center', fontSize: 16 },
  btn: { paddingVertical: 14, paddingHorizontal: 28, borderRadius: 30 },
  white: { color: '#fff', fontWeight: '600' },
});