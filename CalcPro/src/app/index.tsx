import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip, IconButton } from '../components/Controls';
import { Display } from '../components/Display';
import { KeyDef, Pad, SCIENTIFIC, STANDARD } from '../components/Keypad';
import { Fonts } from '../constants/theme';
import { useCalculator } from '../hooks/useCalculator';
import { FeedbackKind, useFeedback } from '../hooks/useFeedback';
import { useSettings } from '../hooks/useSettings';
import { KeyAction } from '../utils/calculator';
import { formatNumber, isPlainNumber, sanitizePaste } from '../utils/math';

export default function CalculatorScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const { colors, settings, update } = useSettings();
  const { state, preview, press } = useCalculator();
  const feedback = useFeedback();

  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 1600);
  };

  const run = (action: KeyAction, kind: FeedbackKind = 'light') => {
    feedback(kind);
    press(action);
  };
  const onKey = (k: KeyDef) => run(k.action, k.haptic);

  const copy = async () => {
    const value = state.evaluated
      ? state.result
      : preview ?? (state.expr && isPlainNumber(state.expr) ? Number(state.expr.replace('−', '-')) : null);
    if (value === null || Number.isNaN(value)) return showToast('Nothing to copy');
    await Clipboard.setStringAsync(String(value));
    feedback('light');
    showToast(`Copied ${formatNumber(value, { grouping: settings.grouping, precision: settings.precision })}`);
  };

  const paste = async () => {
    const text = await Clipboard.getStringAsync();
    if (!sanitizePaste(text)) return showToast('No numbers in clipboard');
    run({ type: 'paste', text });
  };

  const showSci = landscape || settings.scientific;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top', 'bottom', 'left', 'right']}>
      {!landscape && (
        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={[styles.logo, { backgroundColor: colors.accent }]}>
              <Ionicons name="calculator" size={18} color="#FFFFFF" />
            </View>
            <Text style={[styles.brandText, { color: colors.text }]}>
              Calc<Text style={{ color: colors.accent }}>Pro</Text>
            </Text>
          </View>
          <View style={styles.row}>
            <IconButton label="History" icon="time-outline" onPress={() => router.push('/history')} />
            <IconButton label="Settings" icon="settings-outline" onPress={() => router.push('/settings')} />
          </View>
        </View>
      )}

      <Display compact={landscape} />

      <View style={[styles.toolbar, { borderBottomColor: colors.border }]}>
        {!landscape && (
          <Chip label="Scientific" active={settings.scientific} onPress={() => update('scientific', !settings.scientific)} />
        )}
        {showSci && (
          <Chip active label={settings.angle === 'deg' ? 'DEG' : 'RAD'} onPress={() => update('angle', settings.angle === 'deg' ? 'rad' : 'deg')} />
        )}
        <View style={{ flex: 1 }} />
        {landscape && (
          <>
            <IconButton label="History" icon="time-outline" onPress={() => router.push('/history')} />
            <IconButton label="Settings" icon="settings-outline" onPress={() => router.push('/settings')} />
          </>
        )}
        <IconButton label="Copy result" icon="copy-outline" onPress={copy} />
        <IconButton label="Paste" icon="clipboard-outline" onPress={paste} />
        <IconButton
          label="Delete"
          icon="backspace-outline"
          color={colors.accent}
          onPress={() => run({ type: 'delete' })}
          onLongPress={() => run({ type: 'clear' }, 'heavy')}
        />
      </View>

      {landscape ? (
        <View style={[styles.keys, { flex: 2.6, flexDirection: 'row', gap: 8 }]}>
          <Pad rows={SCIENTIFIC} onKey={onKey} compact style={{ flex: 1.3 }} />
          <Pad rows={STANDARD} onKey={onKey} compact />
        </View>
      ) : (
        <View style={[styles.keys, { flex: showSci ? 2.3 : 1.7, gap: 10 }]}>
          {showSci && <Pad rows={SCIENTIFIC} onKey={onKey} compact style={{ flex: 0.5 }} />}
          <Pad rows={STANDARD} onKey={onKey} />
        </View>
      )}

      {toast && (
        <View pointerEvents="none" style={styles.toastWrap}>
          <View style={[styles.toast, { backgroundColor: colors.text }]}>
            <Text style={[styles.toastText, { color: colors.background }]}>{toast}</Text>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  brandText: { fontFamily: Fonts.bold, fontSize: 24, letterSpacing: -0.5 },
  row: { flexDirection: 'row', alignItems: 'center' },
  toolbar: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6, marginBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  keys: { paddingBottom: 8 },
  toastWrap: { position: 'absolute', top: 70, left: 0, right: 0, alignItems: 'center' },
  toast: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20 },
  toastText: { fontFamily: Fonts.medium, fontSize: 14 },
});