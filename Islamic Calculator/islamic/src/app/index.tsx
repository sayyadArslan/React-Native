import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius } from '../constants/theme';
import { GREG_MONTHS, HIJRI_MONTHS, gregorianToHijri } from '../utils/hijri';

const TOOLS = [
  { title: 'Zakat', sub: 'Calculate 2.5%', icon: 'wallet', route: '/zakat', color: '#0F766E' },
  { title: 'Gold & Silver', sub: 'Karat & weight', icon: 'diamond', route: '/gold-silver', color: '#C9A227' },
  { title: 'Inheritance', sub: 'Shares of heirs', icon: 'people', route: '/inheritance', color: '#7C3AED' },
  { title: 'Fitrana', sub: 'Family total', icon: 'home', route: '/fitrana', color: '#EA580C' },
  { title: 'Hijri Date', sub: 'Convert dates', icon: 'calendar', route: '/hijri', color: '#2563EB' },
  { title: 'History', sub: 'Saved results', icon: 'time', route: '/history', color: '#475569' },
] as const;

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const now = new Date();
  const h = gregorianToHijri(now.getFullYear(), now.getMonth() + 1, now.getDate());

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={[styles.header, { paddingTop: insets.top + 24 }]}>
        <Text style={styles.salam}>السلام علیکم</Text>
        <Text style={styles.title}>Islamic Finance Toolkit</Text>
        <View style={styles.dateBox}>
          <Ionicons name="moon" size={16} color={colors.gold} />
          <Text style={styles.dateText}>
            {h.day} {HIJRI_MONTHS[h.month - 1]} {h.year} AH
          </Text>
          <Text style={styles.dateSub}>
            • {now.getDate()} {GREG_MONTHS[now.getMonth()]} {now.getFullYear()}
          </Text>
        </View>
      </View>

      <View style={styles.grid}>
        {TOOLS.map((t) => (
          <Pressable
            key={t.title}
            style={({ pressed }) => [styles.tile, { opacity: pressed ? 0.85 : 1 }]}
            onPress={() => router.push(t.route as any)}
          >
            <View style={[styles.iconWrap, { backgroundColor: t.color + '1A' }]}>
              <Ionicons name={t.icon as any} size={26} color={t.color} />
            </View>
            <Text style={styles.tileTitle}>{t.title}</Text>
            <Text style={styles.tileSub}>{t.sub}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={() => router.push('/privacy-policy' as any)} style={styles.footer}>
        <Ionicons name="shield-checkmark-outline" size={16} color={colors.muted} />
        <Text style={styles.footerText}>Privacy Policy</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingBottom: 32,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    gap: 6,
  },
  salam: { color: '#CFEDE8', fontSize: 16 },
  title: { color: '#fff', fontSize: 26, fontWeight: '800' },
  dateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 10,
  },
  dateText: { color: '#fff', fontWeight: '700' },
  dateSub: { color: '#CFEDE8', fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 12, gap: 12, marginTop: 8 },
  tile: {
    width: '47.5%',
    flexGrow: 1,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    gap: 4,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  iconWrap: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  tileTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  tileSub: { fontSize: 12, color: colors.muted },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 16 },
  footerText: { color: colors.muted, fontSize: 13, textDecorationLine: 'underline' },
});