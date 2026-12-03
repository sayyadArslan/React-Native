import { useMemo } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { useSettings } from '@/store/settingsStore';
import { Colors } from '@/constants/theme';
import { useColors } from '@/hooks/useColors';

export type Opt = { label: string; value: number; active?: boolean };

export function OptionsSheet({ visible, title, subtitle, options, onSelect, onClose }: {
  visible: boolean;
  title: string;
  subtitle?: string;
  options: Opt[];
  onSelect: (value: number) => void;
  onClose: () => void;
}) {
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const accent = useSettings((s) => s.accent);

  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
        {options.map((o) => (
          <Pressable key={o.label} style={styles.item} onPress={() => { onSelect(o.value); onClose(); }}>
            <Text style={[styles.itemText, o.active && { color: accent, fontWeight: '700' }]}>{o.label}</Text>
            {o.active && <Check size={20} color={accent} />}
          </Pressable>
        ))}
      </View>
    </Modal>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: '#000000AA' },
    sheet: { backgroundColor: c.surface, padding: 20, paddingBottom: 34, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
    handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: c.border, marginBottom: 14 },
    title: { color: c.text, fontSize: 18, fontWeight: '700' },
    sub: { color: c.textDim, fontSize: 13, marginTop: 4 },
    item: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
    itemText: { color: c.text, fontSize: 16 },
  });