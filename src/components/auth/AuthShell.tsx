import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Text } from '@/components/ui/text';

type Props = { titulo: string; subtitulo: string; children: ReactNode };

export function AuthShell({ titulo, subtitulo, children }: Props) {
  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          paddingHorizontal: 24,
          paddingVertical: 40,
        }}
      >
        <View className="mb-8 items-center">
          <View className="h-[72px] w-[72px] items-center justify-center rounded-3xl bg-primary/10">
            <Text className="text-3xl">🏠</Text>
          </View>
          <Text className="mt-4 text-3xl font-semibold">{titulo}</Text>
          <Text className="mt-1 text-center text-muted-foreground">{subtitulo}</Text>
        </View>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}