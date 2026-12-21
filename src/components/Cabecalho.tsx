import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Text } from '@/components/ui/text';

type Props = { titulo: string; subtitulo?: string; voltarPara?: string; acao?: ReactNode };

export function Cabecalho({ titulo, subtitulo, voltarPara, acao }: Props) {
  const router = useRouter();
  return (
    <View className="border-b border-border bg-card px-5 pb-4 pt-14">
      {voltarPara ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Voltar para ${voltarPara}`}
          onPress={() => router.back()}
          className="-mt-2 mb-1 min-h-[44px] justify-center"
        >
          <Text className="font-semibold text-primary">‹ {voltarPara}</Text>
        </Pressable>
      ) : null}
      <View className="flex-row items-center justify-between">
        <View className="flex-1 pr-3">
          <Text className="text-2xl font-semibold">{titulo}</Text>
          {subtitulo ? (
            <Text className="mt-1 text-sm text-muted-foreground">{subtitulo}</Text>
          ) : null}
        </View>
        {acao}
      </View>
    </View>
  );
}