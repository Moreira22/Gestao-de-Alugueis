import { View } from 'react-native';
import { Text } from '@/components/ui/text';

export default function MeusImoveis() {
  return (
    <View className="flex-1 items-center justify-center bg-background">
      <Text className="text-xl font-semibold">Meus imóveis</Text>
      <Text className="text-muted-foreground">Em construção</Text>
    </View>
  );
}