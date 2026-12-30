import { Ionicons } from '@expo/vector-icons';
import React, { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { IconButton } from './IconButton';
import { Colors } from '@/constants/theme';

type Props = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  onTitlePress?: () => void;
  right?: ReactNode;
};

export function AppBar({ title, subtitle, onBack, onTitlePress, right }: Props) {
  return (
    <View style={s.bar}>
      {onBack ? <IconButton name="chevron-back" label="Back" onPress={onBack} /> : <View style={{ width: 8 }} />}
      <Pressable style={s.titleWrap} onPress={onTitlePress} disabled={!onTitlePress}>
        <View style={s.row}>
          <Text style={s.title} numberOfLines={1}>{title}</Text>
          {onTitlePress ? <Ionicons name="chevron-down" size={16} color={Colors.muted} /> : null}
        </View>
        {subtitle ? <Text style={s.subtitle} numberOfLines={1}>{subtitle}</Text> : null}
      </Pressable>
      <View style={s.right}>{right}</View>
    </View>
  );
}

const s = StyleSheet.create({
  bar: { height: 56, flexDirection: 'row', alignItems: 'center', paddingRight: 6, borderBottomWidth: 1, borderBottomColor: Colors.border, backgroundColor: Colors.bg },
  titleWrap: { flex: 1, justifyContent: 'center', paddingHorizontal: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  title: { color: Colors.text, fontSize: 17, fontWeight: '700', flexShrink: 1 },
  subtitle: { color: Colors.muted, fontSize: 12, marginTop: 1 },
  right: { flexDirection: 'row', alignItems: 'center' },
});