import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { Cabecalho } from '@/src/components/Cabecalho';
import { EstadoVazio } from '@/src/components/EstadoVazio';
import { Opcoes } from '@/src/components/Opcoes';
import { useSessao } from '@/src/contexts/SessaoContext';
import {
  comprovantesRepository,
  type StatusComprovante,
} from '@/src/repositories/comprovantesRepository';
import { inquilinosRepository } from '@/src/repositories/inquilinosRepository';
import { arquivoDoComprovante } from '@/src/services/arquivosService';
import { abrirCom, compartilhar } from '@/src/services/compartilhamentoService';
import { excluirComprovante } from '@/src/services/comprovantesService';
import { dataCurta, rotuloMes } from '@/src/utils/datas';

type Comprovante = NonNullable<Awaited<ReturnType<typeof comprovantesRepository.obter>>>;

const ROTULO = { pago: 'Pago', pendente: 'Pendente', atrasado: 'Atrasado' } as const;

export default function VisualizarComprovante() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { usuarioId } = useSessao();
  const [comp, setComp] = useState<Comprovante | null>(null);
  const [voltarPara, setVoltarPara] = useState('Comprovantes');
  const [carregando, setCarregando] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (!usuarioId) return;
      (async () => {
        const c = await comprovantesRepository.obter(usuarioId, id);
        setComp(c);
        if (c) {
          const inq = await inquilinosRepository.obter(usuarioId, c.inquilinoId);
          if (inq) setVoltarPara(inq.nome);
        }
        setCarregando(false);
      })();
    }, [usuarioId, id])
  );

  if (carregando) {
    return (
      <View className="flex-1 bg-background">
        <ActivityIndicator className="mt-24" />
      </View>
    );
  }
  if (!comp) {
    return (
      <View className="flex-1 bg-background">
        <Cabecalho titulo="Comprovante" voltarPara="Comprovantes" />
        <EstadoVazio mensagem="Comprovante não encontrado." />
      </View>
    );
  }

  const arquivo = arquivoDoComprovante(comp.caminhoArquivo);
  const arquivoExiste = arquivo.exists;

  async function mudarStatus(novo: StatusComprovante) {
    if (!usuarioId || !comp) return;
    const anterior = comp.status;
    setComp({ ...comp, status: novo });
    try {
      await comprovantesRepository.alterarStatus(usuarioId, comp.id, novo);
    } catch {
      setComp({ ...comp, status: anterior });
      Alert.alert('Erro', 'Não foi possível alterar o status. Tente de novo.');
    }
  }

  function pedirExclusao() {
    Alert.alert('Excluir este comprovante?', 'O arquivo será apagado do celular.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          if (!usuarioId || !comp) return;
          await excluirComprovante(usuarioId, comp);
          router.back();
        },
      },
    ]);
  }

  return (
    <View className="flex-1 bg-background">
      <Cabecalho
        titulo={rotuloMes(comp.dataReferencia)}
        subtitulo={`${ROTULO[comp.status]} · ${dataCurta(comp.atualizadoEm)}`}
        voltarPara={voltarPara}
      />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View className="mb-5 h-80 items-center justify-center overflow-hidden rounded-[14px] border border-border bg-card">
          {!arquivoExiste ? (
            <Text className="px-6 text-center text-muted-foreground">
              O arquivo deste comprovante não foi encontrado no celular.
            </Text>
          ) : comp.tipo === 'foto' ? (
            <Image source={{ uri: arquivo.uri }} className="h-full w-full" resizeMode="contain" />
          ) : (
            <>
              <Text className="text-6xl">📄</Text>
              <Text className="mt-2 text-muted-foreground">Arquivo PDF</Text>
            </>
          )}
        </View>

        <Label nativeID="status" className="mb-1.5">
          Status
        </Label>
        <Opcoes
          valor={comp.status}
          onChange={mudarStatus}
          opcoes={[
            { valor: 'pago', rotulo: 'Pago' },
            { valor: 'pendente', rotulo: 'Pendente' },
            { valor: 'atrasado', rotulo: 'Atrasado' },
          ]}
        />

        <View className="mt-6 gap-3">
          <Button
            className="h-[52px]"
            disabled={!arquivoExiste}
            onPress={() => abrirCom(comp.caminhoArquivo)}
          >
            <Text>Abrir com…</Text>
          </Button>
          <Button
            variant="outline"
            className="h-[52px]"
            disabled={!arquivoExiste}
            onPress={() => compartilhar(comp.caminhoArquivo)}
          >
            <Text>Compartilhar</Text>
          </Button>
          <Button variant="outline" className="h-[52px] border-destructive" onPress={pedirExclusao}>
            <Text className="text-destructive">Excluir comprovante</Text>
          </Button>
        </View>
      </ScrollView>
    </View>
  );
}