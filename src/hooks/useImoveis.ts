import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useSessao } from '@/src/contexts/SessaoContext';
import { imoveisRepository } from '@/src/repositories/imoveisRepository';

export type ImovelResumo = Awaited<ReturnType<typeof imoveisRepository.listar>>[number];

export function useImoveis(busca: string) {
  const { usuarioId } = useSessao();
  const [itens, setItens] = useState<ImovelResumo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    if (!usuarioId) return;
    try {
      setErro('');
      setItens(await imoveisRepository.listar(usuarioId, busca));
    } catch {
      setErro('Não foi possível carregar os imóveis.');
    } finally {
      setCarregando(false);
    }
  }, [usuarioId, busca]);

  // Recarrega sempre que a tela volta a ficar em foco (ex.: depois de salvar)
  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  return { itens, carregando, erro, recarregar: carregar };
}