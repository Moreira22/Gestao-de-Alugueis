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
import { Opcoes } from '@/src/components/Opcoes';
import { useSessao } from '@/src/contexts/SessaoContext';
import { imoveisRepository } from '@/src/repositories/imoveisRepository';
import { pedirExclusaoImovel } from '@/src/services/exclusaoService';
import { imovelSchema, type ImovelForm } from '@/src/validators/cadastros';

export default function NovoImovel() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { usuarioId } = useSessao();

  const {
    control,
    handleSubmit,
    reset,
    setError,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ImovelForm>({
    resolver: zodResolver(imovelSchema),
    defaultValues: { tipo: 'casa', numero: '', nome: '' },
  });

  useEffect(() => {
    if (!id || !usuarioId) return;
    imoveisRepository.obter(usuarioId, id).then((i) => {
      if (i) reset({ tipo: i.tipo, numero: i.numero, nome: i.nome ?? '' });
    });
  }, [id, usuarioId]);

  const salvar = handleSubmit(async (dados) => {
    if (!usuarioId) return;
    const r = await imoveisRepository.salvar(usuarioId, id ?? null, dados);
    if (!r.ok) {
      setError('numero', { message: r.erro });
      return;
    }
    router.back();
  });

  function excluir() {
    if (!usuarioId || !id) return;
    const { tipo, numero } = getValues();
    pedirExclusaoImovel(usuarioId, { id, tipo, numero }, () => router.dismissAll());
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Cabecalho
        titulo={id ? 'Editar imóvel' : 'Novo imóvel'}
        subtitulo="Casa ou apartamento"
      />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16 }}>
        <Label nativeID="tipo" className="mb-1.5">
          Tipo
        </Label>
        <Controller
          control={control}
          name="tipo"
          render={({ field: { value, onChange } }) => (
            <Opcoes
              valor={value}
              onChange={onChange}
              opcoes={[
                { valor: 'casa', rotulo: 'Casa' },
                { valor: 'apartamento', rotulo: 'Apartamento' },
              ]}
            />
          )}
        />

        <Label nativeID="numero" className="mb-1.5 mt-4">
          Número
        </Label>
        <Controller
          control={control}
          name="numero"
          render={({ field: { value, onChange, onBlur } }) => (
            <Input
              aria-labelledby="numero"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoCapitalize="characters"
              className="h-[52px]"
            />
          )}
        />
        {errors.numero ? (
          <Text className="mt-1.5 text-sm text-destructive">{errors.numero.message}</Text>
        ) : null}

        <Label nativeID="nome" className="mb-1.5 mt-4">
          Nome (opcional)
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
              className="h-[52px]"
            />
          )}
        />
        {errors.nome ? (
          <Text className="mt-1.5 text-sm text-destructive">{errors.nome.message}</Text>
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
              <Text className="text-destructive">Excluir imóvel</Text>
            </Button>
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}