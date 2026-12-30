import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Calculator from '../components/Calculator';
import { History, Settings } from '../components/Screens';
import { Converter, Percentage } from '../components/Tools';
import { useStore } from '../hooks/useStore';

const TABS = [['Calc', '±'], ['Percent', '%'], ['Convert', '⇄'], ['History', '↺'], ['Settings', '⚙︎']];

export default function Home() {
  const { theme, tap } = useStore();
  const [tab, setTab] = useState('Calc');
  const [expr, setExpr] = useState('');

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 8, gap: 12 }}>
        <Text style={{ color: theme.text, fontSize: 24, fontWeight: '800' }}>{tab === 'Calc' ? <>Cal<Text style={{ color: theme.accent }}>cora</Text></> : tab}</Text>
        <View style={{ flex: 1 }}>
          {tab === 'Calc' && <Calculator expr={expr} setExpr={setExpr} />}
          {tab === 'Percent' && <Percentage />}
          {tab === 'Convert' && <Converter />}
          {tab === 'History' && <History onReuse={(r) => { setExpr(r); setTab('Calc'); }} />}
          {tab === 'Settings' && <Settings />}
        </View>
      </View>
      <View style={{ flexDirection: 'row', paddingTop: 8 }}>
        {TABS.map(([name, icon], i) => {
          const color = tab === name ? (theme.multi[i] ?? theme.accent) : theme.muted;
          return (
            <Pressable key={name} style={{ flex: 1, alignItems: 'center', paddingVertical: 4 }}
              onPress={() => { tap(); setTab(name); }}>
              <Text style={{ color, fontSize: 22 }}>{icon}</Text>
              <Text style={{ color, fontSize: 12 }}>{name}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}