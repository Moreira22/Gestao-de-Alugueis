import { useState } from 'react';

import { ActivityIndicator, Alert, FlatList, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { Cabecalho } from '@/src/components/Cabecalho';
import { EstadoVazio } from '@/src/components/EstadoVazio';
import { Fab } from '@/src/components/Fab';
import { ItemCard } from '@/src/components/ItemCard';
import { useSessao } from '@/src/contexts/SessaoContext';
import { useImoveis, type ImovelResumo } from '@/src/hooks/useImoveis';
import { pedirExclusaoImovel } from '@/src/services/exclusaoService';
import { plural, tituloImovel } from '@/src/utils/texto';
import { Esqueleto } from '@/src/components/Esqueleto';

export default function MeusImoveis() {
  const router = useRouter();
  const { usuarioId } = useSessao();
  const [busca, setBusca] = useState('');
  const { itens, carregando, erro, recarregar } = useImoveis(busca);

  function menu(i: ImovelResumo) {
    Alert.alert(tituloImovel(i), undefined, [
      { text: 'Editar', onPress: () => router.push({ pathname: '/novo-imovel', params: { id: i.id } }) },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => usuarioId && pedirExclusaoImovel(usuarioId, i, recarregar),
      },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  }

  return (
    <View className="flex-1 bg-background">
      <Cabecalho
        titulo="Meus imóveis"
        subtitulo={busca ? undefined : plural(itens.length, 'imóvel cadastrado', 'imóveis cadastrados')}
        acao={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Configurações"
            onPress={() => router.push('/configuracoes')}
            className="h-11 w-11 items-center justify-center"
          >
            <Text className="text-2xl">⚙️</Text>
          </Pressable>
        }
      />

      <View className="px-4 py-3">
        <Input
          placeholder="Buscar imóvel"
          value={busca}
          onChangeText={setBusca}
          autoCorrect={false}
          className="h-11"
        />
      </View>

      {carregando ? (
        <Esqueleto />
      ) : erro ? (
        <EstadoVazio mensagem={erro} acaoRotulo="Tentar de novo" onAcao={recarregar} />
      ) : (
        <FlatList
          data={itens}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ paddingBottom: 110 }}
          ListEmptyComponent={
            <EstadoVazio
              mensagem={
                busca
                  ? 'Nenhum imóvel encontrado para essa busca.'
                  : 'Nenhum imóvel cadastrado. Toque em + Novo imóvel para começar.'
              }
            />
          }
          renderItem={({ item }) => (
            <ItemCard
              icone="🏠"
              titulo={tituloImovel(item)}
              subtitulo={[
                item.nome,
                item.qtdInquilinos === 0
                  ? 'sem inquilino'
                  : plural(item.qtdInquilinos, 'inquilino', 'inquilinos'),
              ]
                .filter(Boolean)
                .join(' · ')}
              onPress={() => router.push({ pathname: '/imovel/[id]', params: { id: item.id } })}
              onLongPress={() => menu(item)}
            />
          )}
        />
      )}

      <Fab rotulo="+ Novo imóvel" onPress={() => router.push('/novo-imovel')} />
    </View>
  );
}