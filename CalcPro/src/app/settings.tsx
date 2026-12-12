import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { ReactNode } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { IconName, Segmented } from '../components/Controls';
import { Accents, Fonts, ThemeMode } from '../constants/theme';
import { useHistory } from '../hooks/useHistory';
import { useSettings } from '../hooks/useSettings';
import { formatNumber } from '../utils/math';

function Section({ title, children }: { title: string; children: ReactNode }) {
  const { colors } = useSettings();
  return (
    <View style={{ gap: 8 }}>
      <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>{title}</Text>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>{children}</View>
    </View>
  );
}

function Row({
  icon, label, hint, right, onPress, danger,
}: {
  icon: IconName; label: string; hint?: string; right?: ReactNode; onPress?: () => void; danger?: boolean;
}) {
  const { colors } = useSettings();
  const tint = danger ? colors.danger : colors.fnKeyText;
  return (
    <Pressable disabled={!onPress} onPress={onPress} style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}>
      <View style={[styles.rowIcon, { backgroundColor: danger ? colors.danger + '1F' : colors.fnKey }]}>
        <Ionicons name={icon} size={18} color={tint} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowLabel, { color: danger ? colors.danger : colors.text }]}>{label}</Text>
        {hint ? <Text style={[styles.rowHint, { color: colors.textMuted }]}>{hint}</Text> : null}
      </View>
      {right}
    </Pressable>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { settings, update, colors } = useSettings();
  const { items, clear } = useHistory();

  const toggle = (key: 'haptics' | 'sound' | 'grouping' | 'saveHistory') => (
    <Switch
      value={settings[key]}
      onValueChange={(v) => update(key, v)}
      trackColor={{ true: colors.accent, false: colors.border }}
      thumbColor="#FFFFFF"
    />
  );

  const confirmClear = () => {
    if (!items.length) return;
    Alert.alert('Clear history?', 'All saved calculations will be deleted.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clear },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Section title="Appearance">
        <View style={styles.block}>
          <Text style={[styles.rowLabel, { color: colors.text }]}>Theme</Text>
          <Segmented<ThemeMode>
            value={settings.theme}
            onChange={(v) => update('theme', v)}
            options={[
              { label: 'System', value: 'system' },
              { label: 'Light', value: 'light' },
              { label: 'Dark', value: 'dark' },
              { label: 'AMOLED', value: 'amoled' },
            ]}
          />
        </View>
        <View style={styles.block}>
          <Text style={[styles.rowLabel, { color: colors.text }]}>Accent color</Text>
          <View style={styles.swatches}>
            {Accents.map((a) => {
              const active = a.value === settings.accent;
              return (
                <Pressable
                  key={a.value}
                  accessibilityLabel={a.name}
                  onPress={() => update('accent', a.value)}
                  style={[styles.swatchRing, { borderColor: active ? a.value : 'transparent' }]}>
                  <View style={[styles.swatch, { backgroundColor: a.value }]}>
                    {active && <Ionicons name="checkmark" size={18} color="#FFFFFF" />}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </Section>

      <Section title="Feedback">
        <Row icon="phone-portrait-outline" label="Haptic feedback" hint="Vibrate on every key press" right={toggle('haptics')} />
        {Platform.OS === 'android' && (
          <Row
            icon="volume-medium-outline"
            label="Button sound"
            hint="Uses your phone's touch sound setting"
            right={toggle('sound')}
          />
        )}
      </Section>

      <Section title="Numbers">
        <Row
          icon="text-outline"
          label="Number formatting"
          hint={formatNumber(1000000, { grouping: settings.grouping, precision: 2 })}
          right={toggle('grouping')}
        />
        <View style={styles.block}>
          <Text style={[styles.rowLabel, { color: colors.text }]}>Decimal places</Text>
          <Segmented<string>
            value={String(settings.precision)}
            onChange={(v) => update('precision', Number(v))}
            options={['2', '4', '6', '8', '10'].map((v) => ({ label: v, value: v }))}
          />
          <Text style={[styles.rowHint, { color: colors.textMuted }]}>
            Example: {formatNumber(Math.PI, { grouping: settings.grouping, precision: settings.precision })}
          </Text>
        </View>
        <View style={styles.block}>
          <Text style={[styles.rowLabel, { color: colors.text }]}>Angle unit</Text>
          <Segmented<'deg' | 'rad'>
            value={settings.angle}
            onChange={(v) => update('angle', v)}
            options={[
              { label: 'Degree', value: 'deg' },
              { label: 'Radian', value: 'rad' },
            ]}
          />
        </View>
      </Section>

      <Section title="History">
        <Row icon="bookmark-outline" label="Save calculations" hint="Keep results in History" right={toggle('saveHistory')} />
        <Row
          icon="trash-outline"
          label="Clear history"
          hint={`${items.length} saved ${items.length === 1 ? 'calculation' : 'calculations'}`}
          danger
          onPress={confirmClear}
        />
      </Section>

      <Section title="About">
        <Row
          icon="shield-checkmark-outline"
          label="Privacy policy"
          onPress={() => router.push('/privacy')}
          right={<Ionicons name="chevron-forward" size={18} color={colors.textMuted} />}
        />
        <Row
          icon="information-circle-outline"
          label="Version"
          right={<Text style={[styles.rowHint, { color: colors.textMuted }]}>{Constants.expoConfig?.version ?? '1.0.0'}</Text>}
        />
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 22, paddingBottom: 40 },
  sectionTitle: { fontFamily: Fonts.semibold, fontSize: 14, marginLeft: 4 },
  card: { borderRadius: 20, borderWidth: 1, paddingVertical: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 10 },
  rowIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { fontFamily: Fonts.medium, fontSize: 16 },
  rowHint: { fontFamily: Fonts.regular, fontSize: 13, marginTop: 2 },
  block: { paddingHorizontal: 14, paddingVertical: 10, gap: 10 },
  swatches: { flexDirection: 'row', justifyContent: 'space-between' },
  swatchRing: { padding: 3, borderRadius: 24, borderWidth: 2 },
  swatch: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});