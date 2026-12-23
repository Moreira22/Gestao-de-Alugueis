import { View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

type Props = { mensagem: string; acaoRotulo?: string; onAcao?: () => void };

export function EstadoVazio({ mensagem, acaoRotulo, onAcao }: Props) {
  return (
    <View className="items-center px-8 py-16">
      <Text className="text-center text-muted-foreground">{mensagem}</Text>
      {acaoRotulo && onAcao ? (
        <Button variant="outline" className="mt-4 min-h-[48px]" onPress={onAcao}>
          <Text>{acaoRotulo}</Text>
        </Button>
      ) : null}
    </View>
  );
}