import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { Cabecalho } from '@/src/components/Cabecalho';
import { Opcoes } from '@/src/components/Opcoes';
import { SeletorMes } from '@/src/components/SeletorMes';
import { useSessao } from '@/src/contexts/SessaoContext';
import type { StatusComprovante } from '@/src/repositories/comprovantesRepository';
import type { ArquivoEscolhido } from '@/src/services/arquivosService';
import { adicionarComprovante } from '@/src/services/comprovantesService';
import { mesAtual } from '@/src/utils/datas';

export default function NovoComprovante() {
  const router = useRouter();
  const { usuarioId } = useSessao();
  const p = useLocalSearchParams<{
    inquilinoId: string;
    uri: string;
    nome: string;
    tipo: 'foto' | 'pdf';
    tamanho: string;
  }>();

  const arquivo: ArquivoEscolhido = {
    uri: p.uri,
    nome: p.nome,
    tipo: p.tipo,
    tamanho: p.tamanho ? Number(p.tamanho) : null,
  };

  const [mes, setMes] = useState(mesAtual());
  const [status, setStatus] = useState<StatusComprovante>('pago');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    if (!usuarioId) return;
    setErro('');
    setSalvando(true);
    const r = await adicionarComprovante(usuarioId, p.inquilinoId, arquivo, mes, status);
    setSalvando(false);
    if (!r.ok) {
      setErro(r.erro);
      return;
    }
    router.back();
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Cabecalho titulo="Adicionar comprovante" subtitulo="Confirme os dados antes de salvar" />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View className="mb-5 items-center justify-center overflow-hidden rounded-[14px] border border-border bg-card">
          {arquivo.tipo === 'foto' ? (
            <Image source={{ uri: arquivo.uri }} className="h-48 w-full" resizeMode="cover" />
          ) : (
            <View className="h-32 items-center justify-center">
              <Text className="text-4xl">📄</Text>
            </View>
          )}
          <Text className="px-3 py-2 text-sm text-muted-foreground" numberOfLines={1}>
            {arquivo.nome}
          </Text>
        </View>

        <Label nativeID="mes" className="mb-1.5">
          Mês de referência
        </Label>
        <SeletorMes valor={mes} onChange={setMes} />

        <Label nativeID="status" className="mb-1.5 mt-4">
          Status
        </Label>
        <Opcoes
          valor={status}
          onChange={setStatus}
          opcoes={[
            { valor: 'pago', rotulo: 'Pago' },
            { valor: 'pendente', rotulo: 'Pendente' },
            { valor: 'atrasado', rotulo: 'Atrasado' },
          ]}
        />

        {erro ? <Text className="mt-4 text-sm text-destructive">{erro}</Text> : null}

        <View className="mt-6 gap-3">
          <Button className="h-[52px]" onPress={salvar} disabled={salvando}>
            <Text>{salvando ? 'Salvando…' : 'Salvar'}</Text>
          </Button>
          <Button variant="outline" className="h-[52px]" onPress={() => router.back()}>
            <Text>Cancelar</Text>
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}