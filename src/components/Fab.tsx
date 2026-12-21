import { Pressable } from 'react-native';
import { Text } from '@/components/ui/text';

export function Fab({ rotulo, onPress }: { rotulo: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="absolute bottom-7 right-5 h-[52px] items-center justify-center rounded-full bg-primary px-6 active:opacity-80"
    >
      <Text className="font-semibold text-primary-foreground">{rotulo}</Text>
    </Pressable>
  );
}