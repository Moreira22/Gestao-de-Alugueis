import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

export default function MeusImoveis() {
  const router = useRouter();
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-background">
      <Text className="text-xl font-semibold">Meus imóveis</Text>
      <Text className="text-muted-foreground">Em construção</Text>
      <Button variant="outline" onPress={() => router.push('/configuracoes')}>
        <Text>Configurações</Text>
      </Button>
    </View>
  );
}