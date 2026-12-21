import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useSessao } from '@/src/contexts/SessaoContext';
import { inquilinosRepository } from '@/src/repositories/inquilinosRepository';

export type InquilinoResumo = Awaited<
  ReturnType<typeof inquilinosRepository.listarPorImovel>
>[number];

export function useInquilinos(imovelId: string) {
  const { usuarioId } = useSessao();
  const [itens, setItens] = useState<InquilinoResumo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    if (!usuarioId) return;
    try {
      setErro('');
      setItens(await inquilinosRepository.listarPorImovel(usuarioId, imovelId));
    } catch {
      setErro('Não foi possível carregar os inquilinos.');
    } finally {
      setCarregando(false);
    }
  }, [usuarioId, imovelId]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  return { itens, carregando, erro, recarregar: carregar };
}