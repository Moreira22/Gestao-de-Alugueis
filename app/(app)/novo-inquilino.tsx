import { useEffect } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { Cabecalho } from '@/src/components/Cabecalho';
import { useSessao } from '@/src/contexts/SessaoContext';
import { inquilinosRepository } from '@/src/repositories/inquilinosRepository';
import { pedirExclusaoInquilino } from '@/src/services/exclusaoService';
import { inquilinoSchema, type InquilinoForm } from '@/src/validators/cadastros';

export default function NovoInquilino() {
  const router = useRouter();
  const { imovelId, id } = useLocalSearchParams<{ imovelId: string; id?: string }>();
  const { usuarioId } = useSessao();

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<InquilinoForm>({
    resolver: zodResolver(inquilinoSchema),
    defaultValues: { nome: '', responsavel: '' },
  });

  useEffect(() => {
    if (!id || !usuarioId) return;
    inquilinosRepository.obter(usuarioId, id).then((i) => {
      if (i) reset({ nome: i.nome, responsavel: i.responsavel ?? '' });
    });
  }, [id, usuarioId]);

  const salvar = handleSubmit(async (dados) => {
    if (!usuarioId) return;
    await inquilinosRepository.salvar(usuarioId, imovelId, id ?? null, dados);
    router.back();
  });

  function excluir() {
    if (!usuarioId || !id) return;
    pedirExclusaoInquilino(usuarioId, { id, nome: getValues('nome') }, () => router.back());
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Cabecalho titulo={id ? 'Editar inquilino' : 'Novo inquilino'} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16 }}>
        <Label nativeID="nome" className="mb-1.5">
          Nome
        </Label>
        <Controller
          control={control}
          name="nome"
          render={({ field: { value, onChange, onBlur } }) => (
            <Input
              aria-labelledby="nome"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoCapitalize="words"
              className="h-[52px]"
            />
          )}
        />
        {errors.nome ? (
          <Text className="mt-1.5 text-sm text-destructive">{errors.nome.message}</Text>
        ) : null}

        <Label nativeID="responsavel" className="mb-1.5 mt-4">
          Responsável (opcional)
        </Label>
        <Controller
          control={control}
          name="responsavel"
          render={({ field: { value, onChange, onBlur } }) => (
            <Input
              aria-labelledby="responsavel"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoCapitalize="words"
              className="h-[52px]"
            />
          )}
        />
        {errors.responsavel ? (
          <Text className="mt-1.5 text-sm text-destructive">{errors.responsavel.message}</Text>
        ) : null}

        <View className="mt-6 gap-3">
          <Button className="h-[52px]" onPress={salvar} disabled={isSubmitting}>
            <Text>{isSubmitting ? 'Salvando…' : 'Salvar'}</Text>
          </Button>
          <Button variant="outline" className="h-[52px]" onPress={() => router.back()}>
            <Text>Cancelar</Text>
          </Button>
          {id ? (
            <Button variant="outline" className="h-[52px] border-destructive" onPress={excluir}>
              <Text className="text-destructive">Excluir inquilino</Text>
            </Button>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}