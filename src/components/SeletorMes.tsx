import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { mudarMes, rotuloMes } from '@/src/utils/datas';

type Props = { valor: string; onChange: (novo: string) => void };

export function SeletorMes({ valor, onChange }: Props) {
  return (
    <View className="h-[52px] flex-row items-center justify-between rounded-md border border-input bg-card">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Mês anterior"
        onPress={() => onChange(mudarMes(valor, -1))}
        className="h-[52px] w-14 items-center justify-center"
      >
        <Text className="text-xl text-primary">‹</Text>
      </Pressable>
      <Text className="font-semibold">{rotuloMes(valor)}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Próximo mês"
        onPress={() => onChange(mudarMes(valor, 1))}
        className="h-[52px] w-14 items-center justify-center"
      >
        <Text className="text-xl text-primary">›</Text>
      </Pressable>
    </View>
  );
}