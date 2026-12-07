import { useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { sessao } from '@/src/contexts/sessao';

export default function LoginScreen() {
  const router = useRouter();
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  function entrar() {
    if (senha.length < 6) {
      setErro('A senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    // TODO (Sprint 1): conferir a senha com o hash salvo
    setErro('');
    sessao.entrar();
    router.replace('/');
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View className="flex-1 justify-center px-6">
        <View className="mb-8 items-center">
          <View className="h-[72px] w-[72px] items-center justify-center rounded-3xl bg-primary/10">
            <Text className="text-3xl">🏠</Text>
          </View>
          <Text className="mt-4 text-3xl font-semibold">Aluguéis</Text>
          <Text className="mt-1 text-muted-foreground">
            Entre para ver seus imóveis
          </Text>
        </View>

        <Label nativeID="senha-label" className="mb-1.5">
          Senha
        </Label>
        <Input
          aria-labelledby="senha-label"
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={entrar}
          className="h-[52px]"
        />
        {erro ? <Text className="mt-2 text-sm text-destructive">{erro}</Text> : null}

        <Button className="mt-6 h-[52px]" onPress={entrar}>
          <Text>Entrar</Text>
        </Button>
        <Button variant="outline" className="mt-3 h-[52px]" disabled>
          <Text>Entrar com digital</Text>
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
}