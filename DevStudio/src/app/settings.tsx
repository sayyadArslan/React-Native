import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '@/components/AppBar';
import { Colors, Radius } from '@/constants/theme';
import { useSettings } from '@/hooks/useSettings';

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <View style={s.row}>
      <View style={{ flex: 1 }}>
        <Text style={s.label}>{label}</Text>
        {hint ? <Text style={s.hint}>{hint}</Text> : null}
      </View>
      {children}
    </View>
  );
}

function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <Switch
      accessibilityLabel={label}
      value={value}
      onValueChange={onChange}
      trackColor={{ false: '#2A2A2A', true: '#FFFFFF' }}
      thumbColor={value ? '#000000' : '#8C8C8C'}
    />
  );
}

function Stepper({ value, onChange, min, max, label }: { value: number; onChange: (v: number) => void; min: number; max: number; label: string }) {
  return (
    <View style={s.stepper}>
      <Pressable accessibilityLabel={`Decrease ${label}`} style={s.stepBtn} onPress={() => onChange(Math.max(min, value - 1))}><Text style={s.stepText}>−</Text></Pressable>
      <Text style={s.stepValue}>{value}</Text>
      <Pressable accessibilityLabel={`Increase ${label}`} style={s.stepBtn} onPress={() => onChange(Math.min(max, value + 1))}><Text style={s.stepText}>+</Text></Pressable>
    </View>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { settings, update } = useSettings();

  return (
    <SafeAreaView style={s.root} edges={['top', 'left', 'right', 'bottom']}>
      <AppBar title="Settings" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View style={s.group}>
          <Row label="Font size"><Stepper label="font size" value={settings.fontSize} min={10} max={24} onChange={(v) => update({ fontSize: v })} /></Row>
          <Row label="Tab size">
            <View style={s.seg}>
              {([2, 4] as const).map((n) => (
                <Pressable key={n} onPress={() => update({ tabSize: n })} style={[s.segItem, settings.tabSize === n && { backgroundColor: Colors.text }]}>
                  <Text style={[s.segText, settings.tabSize === n && { color: Colors.inverse }]}>{n}</Text>
                </Pressable>
              ))}
            </View>
          </Row>
          <Row label="Word wrap"><Toggle label="Word wrap" value={settings.wordWrap} onChange={(v) => update({ wordWrap: v })} /></Row>
          <Row label="Line numbers"><Toggle label="Line numbers" value={settings.lineNumbers} onChange={(v) => update({ lineNumbers: v })} /></Row>
          <Row label="Auto save" hint="Saves a moment after you stop typing."><Toggle label="Auto save" value={settings.autoSave} onChange={(v) => update({ autoSave: v })} /></Row>
        </View>

        <View style={s.group}>
          <Pressable style={s.row} onPress={() => router.push('/privacy')}>
            <Text style={[s.label, { flex: 1 }]}>Privacy policy</Text>
            <Text style={s.hint}>View</Text>
          </Pressable>
          <Row label="Version"><Text style={s.hint}>1.0.0</Text></Row>
        </View>

        <Text style={s.foot}>Everything you write stays on this device. DevStudio has no accounts, no cloud and no tracking.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  group: { borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md, backgroundColor: Colors.surface, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border },
  label: { color: Colors.text, fontSize: 16, fontWeight: '600' },
  hint: { color: Colors.muted, fontSize: 13, marginTop: 1 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stepBtn: { width: 36, height: 36, borderRadius: 8, backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center' },
  stepText: { color: Colors.text, fontSize: 20, fontWeight: '700' },
  stepValue: { color: Colors.text, minWidth: 34, textAlign: 'center', fontSize: 16, fontWeight: '700' },
  seg: { flexDirection: 'row', borderWidth: 1, borderColor: Colors.borderStrong, borderRadius: 8, overflow: 'hidden' },
  segItem: { paddingHorizontal: 18, paddingVertical: 8 },
  segText: { color: Colors.text, fontWeight: '700' },
  foot: { color: Colors.dim, fontSize: 12, textAlign: 'center', lineHeight: 18, paddingHorizontal: 12 },
});