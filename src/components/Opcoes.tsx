import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';

type Props<T extends string> = {
  opcoes: { valor: T; rotulo: string }[];
  valor: T;
  onChange: (valor: T) => void;
};

export function Opcoes<T extends string>({ opcoes, valor, onChange }: Props<T>) {
  return (
    <View className="flex-row gap-2">
      {opcoes.map((o) => {
        const ativo = o.valor === valor;
        return (
          <Pressable
            key={o.valor}
            accessibilityRole="radio"
            accessibilityState={{ selected: ativo }}
            onPress={() => onChange(o.valor)}
            className={`min-h-[44px] flex-1 items-center justify-center rounded-xl border px-2 ${
              ativo ? 'border-primary bg-primary/10' : 'border-border bg-card'
            }`}
          >
            <Text className={ativo ? 'font-semibold' : ''}>{o.rotulo}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}