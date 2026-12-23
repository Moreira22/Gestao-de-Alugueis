import { Text } from '@/components/ui/text';
import { Cabecalho } from '@/src/components/Cabecalho';
import { Esqueleto } from '@/src/components/Esqueleto';
import { EstadoVazio } from '@/src/components/EstadoVazio';
import { ItemCard } from '@/src/components/ItemCard';
import { Selo } from '@/src/components/Selo';
import { useSessao } from '@/src/contexts/SessaoContext';
import { useComprovantes } from '@/src/hooks/useComprovantes';
import { imoveisRepository } from '@/src/repositories/imoveisRepository';
import { inquilinosRepository } from '@/src/repositories/inquilinosRepository';
import { escolherDaGaleria, escolherPdf, tirarFoto } from '@/src/services/anexosService';
import type { ArquivoEscolhido } from '@/src/services/arquivosService';
import { dataCurta, rotuloMes } from '@/src/utils/datas';
import { tituloImovel } from '@/src/utils/texto';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';

const ROTULO = { pago: 'Pago', pendente: 'Pendente', atrasado: 'Atrasado' } as const;
const TOM = { pago: 'ok', pendente: 'aviso', atrasado: 'erro' } as const;

function BotaoAnexo(props: { icone: string; rotulo: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.rotulo}
      onPress={props.onPress}
      className="min-h-[64px] flex-1 items-center justify-center gap-1 rounded-[14px] border border-primary bg-card active:opacity-80">
      <Text className="text-xl">{props.icone}</Text>
      <Text className="text-[13px] font-semibold">{props.rotulo}</Text>
    </Pressable>
  );
}

export default function ComprovantesDoInquilino() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { usuarioId } = useSessao();
  const [nome, setNome] = useState('Inquilino');
  const [imovelRotulo, setImovelRotulo] = useState('Inquilinos');
  const { itens, carregando, erro, recarregar } = useComprovantes(id);

  useFocusEffect(
    useCallback(() => {
      if (!usuarioId) return;
      (async () => {
        const inq = await inquilinosRepository.obter(usuarioId, id);
        if (!inq) return;
        setNome(inq.nome);
        const imovel = await imoveisRepository.obter(usuarioId, inq.imovelId);
        if (imovel) setImovelRotulo(tituloImovel(imovel));
      })();
    }, [usuarioId, id])
  );

  async function anexar(origem: () => Promise<ArquivoEscolhido | null>) {
    const arquivo = await origem();
    if (!arquivo) return;
    router.push({
      pathname: '/novo-comprovante',
      params: {
        inquilinoId: id,
        uri: arquivo.uri,
        nome: arquivo.nome,
        tipo: arquivo.tipo,
        tamanho: arquivo.tamanho === null ? '' : String(arquivo.tamanho),
      },
    });
  }

  return (
    <View className="flex-1 bg-background">
      <Cabecalho titulo={nome} subtitulo="Comprovantes de pagamento" voltarPara={imovelRotulo} />

      <View className="flex-row gap-2.5 px-4 py-4">
        <BotaoAnexo icone="📷" rotulo="Foto" onPress={() => anexar(tirarFoto)} />
        <BotaoAnexo icone="🖼️" rotulo="Galeria" onPress={() => anexar(escolherDaGaleria)} />
        <BotaoAnexo icone="📄" rotulo="PDF" onPress={() => anexar(escolherPdf)} />
      </View>

      {carregando ? (
        <Esqueleto />
      ) : erro ? (
        <EstadoVazio mensagem={erro} acaoRotulo="Tentar de novo" onAcao={recarregar} />
      ) : (
        <FlatList
          data={itens}
          keyExtractor={(c) => c.id}
          contentContainerStyle={{ paddingBottom: 40 }}
          initialNumToRender={12}
          maxToRenderPerBatch={12}
          windowSize={7}
          removeClippedSubviews
          ListEmptyComponent={
            <EstadoVazio mensagem="Nenhum comprovante ainda. Use Foto, Galeria ou PDF para adicionar." />
          }
          renderItem={({ item }) => (
            <ItemCard
              icone={item.tipo === 'pdf' ? '📄' : '🖼️'}
              titulo={rotuloMes(item.dataReferencia)}
              subtitulo={`${item.tipo === 'pdf' ? 'PDF' : 'Foto'} · ${dataCurta(item.atualizadoEm)}`}
              direita={<Selo texto={ROTULO[item.status]} tom={TOM[item.status]} />}
              // Na Sprint 4 isso abre a visualização
              onPress={() =>
                router.push({ pathname: '/comprovante/[id]', params: { id: item.id } })
              }
            />
          )}
        />
      )}
    </View>
  );
}
