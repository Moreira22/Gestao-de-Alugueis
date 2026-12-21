import { View } from 'react-native';
import { Text } from '@/components/ui/text';

export function EstadoVazio({ mensagem }: { mensagem: string }) {
  return (
    <View className="items-center px-8 py-16">
      <Text className="text-center text-muted-foreground">{mensagem}</Text>
    </View>
  );
}