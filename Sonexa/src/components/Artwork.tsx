import { LinearGradient } from 'expo-linear-gradient';
import { Music } from 'lucide-react-native';

const palette: [string, string][] = [
  ['#8B5CF6', '#312E81'], ['#F59E0B', '#7C2D12'], ['#10B981', '#064E3B'],
  ['#EC4899', '#831843'], ['#3B82F6', '#1E3A8A'], ['#EF4444', '#7F1D1D'],
];
const hash = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
};

export function Artwork({ seed, size, radius }: { seed: string; size: number; radius?: number }) {
  return (
    <LinearGradient
      colors={palette[hash(seed) % palette.length]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        width: size, height: size, borderRadius: radius ?? size * 0.2,
        alignItems: 'center', justifyContent: 'center',
      }}>
      <Music size={size * 0.4} color="#ffffffaa" />
    </LinearGradient>
  );
}