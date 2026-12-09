import type { ComponentProps } from 'react';
import { View } from 'react-native';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';

type Props = ComponentProps<typeof Input> & {
  id: string;
  rotulo: string;
  erro?: string;
};

export function CampoSenha({ id, rotulo, erro, ...props }: Props) {
  return (
    <View className="mb-4">
      <Label nativeID={id} className="mb-1.5">
        {rotulo}
      </Label>
      <Input
        aria-labelledby={id}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        className="h-[52px]"
        {...props}
      />
      {erro ? <Text className="mt-1.5 text-sm text-destructive">{erro}</Text> : null}
    </View>
  );
}