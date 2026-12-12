import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Fonts } from '../constants/theme';
import { useSettings } from '../hooks/useSettings';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function IconButton({
  icon, onPress, onLongPress, color, size = 22, label,
}: {
  icon: IconName; onPress: () => void; onLongPress?: () => void; color?: string; size?: number; label: string;
}) {
  const { colors } = useSettings();
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [styles.icon, { backgroundColor: pressed ? colors.fnKey : 'transparent' }]}>
      <Ionicons name={icon} size={size} color={color ?? colors.textMuted} />
    </Pressable>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  const { colors } = useSettings();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: active ? colors.fnKey : 'transparent', borderColor: active ? 'transparent' : colors.border, opacity: pressed ? 0.7 : 1 },
      ]}>
      <Text style={[styles.chipText, { color: active ? colors.fnKeyText : colors.textMuted }]}>{label}</Text>
    </Pressable>
  );
}

export function Segmented<T extends string>({
  options, value, onChange,
}: {
  options: { label: string; value: T }[]; value: T; onChange: (v: T) => void;
}) {
  const { colors } = useSettings();
  return (
    <View style={[styles.seg, { backgroundColor: colors.background }]}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => onChange(o.value)} style={[styles.segItem, active && { backgroundColor: colors.accent }]}>
            <Text style={[styles.segText, { color: active ? '#FFFFFF' : colors.textMuted }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  icon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  chip: { paddingHorizontal: 14, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  chipText: { fontFamily: Fonts.semibold, fontSize: 13 },
  seg: { flexDirection: 'row', borderRadius: 14, padding: 4, gap: 4 },
  segItem: { flex: 1, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segText: { fontFamily: Fonts.semibold, fontSize: 14 },
});