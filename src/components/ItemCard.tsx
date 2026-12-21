import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';

type Props = {
  icone: string;
  titulo: string;
  subtitulo?: string;
  direita?: ReactNode;
  onPress: () => void;
  onLongPress?: () => void;
};

export function ItemCard({ icone, titulo, subtitulo, direita, onPress, onLongPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      onLongPress={onLongPress}
      className="mx-4 mb-2.5 min-h-[44px] flex-row items-center gap-3.5 rounded-[14px] border border-border bg-card p-3.5 active:opacity-80"
    >
      <View className="h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
        <Text className="text-xl">{icone}</Text>
      </View>
      <View className="flex-1">
        <Text className="font-semibold" numberOfLines={1}>
          {titulo}
        </Text>
        {subtitulo ? (
          <Text className="mt-0.5 text-[13px] text-muted-foreground" numberOfLines={1}>
            {subtitulo}
          </Text>
        ) : null}
      </View>
      {direita}
    </Pressable>
  );
}