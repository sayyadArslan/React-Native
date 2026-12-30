import * as Clipboard from 'expo-clipboard';
import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../hooks/use-app-theme';
import type { Scan } from '../hooks/use-history';

export function describe({ data, type }: Scan) {
  if (/^https?:\/\//i.test(data)) return 'Website';
  if (/^WIFI:/i.test(data)) return 'Wi-Fi';
  if (/^(mailto:|MATMSG:)/i.test(data) || /^\S+@\S+\.\S+$/.test(data)) return 'Email';
  if (/^tel:/i.test(data)) return 'Phone';
  return type.includes('qr') || type === '256' ? 'Text' : 'Barcode';
}
function pretty(data: string) {
  if (!/^WIFI:/i.test(data)) return data;
  const get = (k: string) => data.match(new RegExp(`[:;]${k}:((?:\\\\.|[^;])*)`))?.[1].replace(/\\(.)/g, '$1') ?? '';
  return `Network: ${get('S')}\nPassword: ${get('P') || 'None'}\nSecurity: ${get('T') || 'Open'}`;
}

export function ResultSheet({ scan, onClose }: { scan: Scan | null; onClose: () => void }) {
  const { c } = useAppTheme();
  const y = useRef(new Animated.Value(400)).current;
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!scan) return;
    setCopied(false);
    y.setValue(400);
    Animated.spring(y, { toValue: 0, useNativeDriver: true }).start();
  }, [scan, y]);
  if (!scan) return null;
  const kind = describe(scan);
  const open = () =>
    Alert.alert('Open website?', scan.data, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Open', onPress: () => Linking.openURL(scan.data.replace(/^https?/i, (m) => m.toLowerCase())).catch(() => Alert.alert('Could not open this link')) },
    ]);
  const button = (label: string, onPress: () => void, primary = false) => (
    <Pressable onPress={onPress} style={[s.btn, { backgroundColor: primary ? c.accent : c.bg }]}>
      <Text style={{ color: primary ? '#fff' : c.text, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.shade}>
        <Animated.View style={[s.sheet, { backgroundColor: c.card, transform: [{ translateY: y }] }]}>
          <Text style={{ color: c.accent, fontWeight: '700' }}>{kind}</Text>
          <ScrollView style={{ maxHeight: 180 }}>
            <Text selectable style={{ color: c.text, fontSize: 18 }}>{pretty(scan.data)}</Text>
          </ScrollView>
          {kind === 'Website' && button('Open website', open, true)}
          {button(copied ? 'Copied' : 'Copy', async () => { await Clipboard.setStringAsync(scan.data); setCopied(true); }, kind !== 'Website')}
          {button('Close', onClose)}
        </Animated.View>
      </View>
    </Modal>
  );
}
const s = StyleSheet.create({
  shade: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#0008' },
  sheet: { padding: 24, paddingBottom: 36, gap: 12, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  btn: { padding: 15, borderRadius: 14, alignItems: 'center' },
});