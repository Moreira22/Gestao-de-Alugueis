import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Cabecalho } from '@/src/components/Cabecalho';
import { EstadoVazio } from '@/src/components/EstadoVazio';
import { Fab } from '@/src/components/Fab';
import { ItemCard } from '@/src/components/ItemCard';
import { Selo } from '@/src/components/Selo';
import { useSessao } from '@/src/contexts/SessaoContext';
import { useInquilinos, type InquilinoResumo } from '@/src/hooks/useInquilinos';
import { imoveisRepository } from '@/src/repositories/imoveisRepository';
import { pedirExclusaoInquilino } from '@/src/services/exclusaoService';
import { tituloImovel } from '@/src/utils/texto';
import { Esqueleto } from '@/src/components/Esqueleto';

type Imovel = Awaited<ReturnType<typeof imoveisRepository.obter>>;

export default function InquilinosDoImovel() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { usuarioId } = useSessao();
  const [imovel, setImovel] = useState<Imovel>(null);
  const { itens, carregando, erro, recarregar } = useInquilinos(id);

  useFocusEffect(
    useCallback(() => {
      if (usuarioId) imoveisRepository.obter(usuarioId, id).then(setImovel);
    }, [usuarioId, id])
  );

  function menu(i: InquilinoResumo) {
    Alert.alert(i.nome, undefined, [
      {
        text: 'Editar',
        onPress: () =>
          router.push({ pathname: '/novo-inquilino', params: { imovelId: id, id: i.id } }),
      },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => usuarioId && pedirExclusaoInquilino(usuarioId, i, recarregar),
      },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  }

  return (
    <View className="flex-1 bg-background">
      <Cabecalho
        titulo={imovel ? tituloImovel(imovel) : 'Imóvel'}
        subtitulo={imovel?.nome ?? undefined}
        voltarPara="Imóveis"
      />
      <View className="h-4" />

      {carregando ? (
        <Esqueleto />
      ) : erro ? (
        <EstadoVazio mensagem={erro} acaoRotulo="Tentar de novo" onAcao={recarregar} />
      ) : (
        <FlatList
          data={itens}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ paddingBottom: 110 }}
          ListEmptyComponent={<EstadoVazio mensagem="Nenhum inquilino neste imóvel." />}
          renderItem={({ item }) => (
            <ItemCard
              icone="👤"
              titulo={item.nome}
              subtitulo={item.responsavel ? `Responsável: ${item.responsavel}` : undefined}
              direita={
                <Selo texto={item.atrasado ? 'Atrasado' : 'Em dia'} tom={item.atrasado ? 'erro' : 'ok'} />
              }
              // Na Sprint 3 isso abre a lista de comprovantes
              onPress={() => router.push({ pathname: '/inquilino/[id]', params: { id: item.id } })}
              onLongPress={() => menu(item)}
            />
          )}
        />
      )}

      <Fab
        rotulo="+ Novo inquilino"
        onPress={() => router.push({ pathname: '/novo-inquilino', params: { imovelId: id } })}
      />
    </View>
  );
}