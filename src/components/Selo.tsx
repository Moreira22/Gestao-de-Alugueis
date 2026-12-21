import { View } from 'react-native';
import { Text } from '@/components/ui/text';

const fundo = {
  ok: 'bg-emerald-100',
  aviso: 'bg-amber-100',
  erro: 'bg-red-100',
};
const texto = {
  ok: 'text-emerald-800',
  aviso: 'text-amber-800',
  erro: 'text-red-800',
};

export function Selo({ texto: rotulo, tom }: { texto: string; tom: 'ok' | 'aviso' | 'erro' }) {
  return (
    <View className={`rounded-full px-2.5 py-1 ${fundo[tom]}`}>
      <Text className={`text-xs font-semibold ${texto[tom]}`}>{rotulo}</Text>
    </View>
  );
}