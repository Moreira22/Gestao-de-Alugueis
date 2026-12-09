import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Cabecalho } from '@/src/components/Cabecalho';
import { CampoSenha } from '@/src/components/auth/CampoSenha';
import { useSessao } from '@/src/contexts/SessaoContext';
import { alterarSenhaSchema, type AlterarSenhaDados } from '@/src/validators/senha';

export default function AlterarSenha() {
  const router = useRouter();
  const { alterarSenha } = useSessao();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AlterarSenhaDados>({
    resolver: zodResolver(alterarSenhaSchema),
    defaultValues: { atual: '', nova: '', confirmacao: '' },
  });

  const enviar = handleSubmit(async ({ atual, nova }) => {
    const r = await alterarSenha(atual, nova);
    if (r.ok) {
      Alert.alert('Senha alterada', 'Use a nova senha no próximo acesso.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
      return;
    }
    setError('atual', {
      message:
        r.motivo === 'bloqueado'
          ? `Muitas tentativas. Tente de novo em ${r.segundos} segundos.`
          : 'Senha atual incorreta.',
    });
  });

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Cabecalho titulo="Alterar senha" voltarPara="Configurações" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16 }}>
        <Controller
          control={control}
          name="atual"
          render={({ field: { value, onChange, onBlur } }) => (
            <CampoSenha
              id="atual"
              rotulo="Senha atual"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              erro={errors.atual?.message}
              returnKeyType="next"
            />
          )}
        />
        <Controller
          control={control}
          name="nova"
          render={({ field: { value, onChange, onBlur } }) => (
            <CampoSenha
              id="nova"
              rotulo="Nova senha"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              erro={errors.nova?.message}
              returnKeyType="next"
            />
          )}
        />
        <Controller
          control={control}
          name="confirmacao"
          render={({ field: { value, onChange, onBlur } }) => (
            <CampoSenha
              id="confirmacao"
              rotulo="Repita a nova senha"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              erro={errors.confirmacao?.message}
              returnKeyType="done"
              onSubmitEditing={enviar}
            />
          )}
        />
        <View className="mt-2">
          <Button className="h-[52px]" onPress={enviar} disabled={isSubmitting}>
            <Text>{isSubmitting ? 'Salvando…' : 'Salvar nova senha'}</Text>
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}