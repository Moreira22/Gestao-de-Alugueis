import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useSessao } from '@/src/contexts/SessaoContext';
import { comprovantesRepository } from '@/src/repositories/comprovantesRepository';

export type ComprovanteItem = Awaited<
  ReturnType<typeof comprovantesRepository.listarPorInquilino>
>[number];

export function useComprovantes(inquilinoId: string) {
  const { usuarioId } = useSessao();
  const [itens, setItens] = useState<ComprovanteItem[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    if (!usuarioId) return;
    try {
      setErro('');
      const inicio = Date.now();
      const lista = await comprovantesRepository.listarPorInquilino(usuarioId, inquilinoId);
      setItens(lista);
      if (__DEV__) {
        console.log(`[perf] ${lista.length} comprovantes carregados em ${Date.now() - inicio} ms`);
      }
    } catch {
      setErro('Não foi possível carregar os comprovantes.');
    } finally {
      setCarregando(false);
    }
  }, [usuarioId, inquilinoId]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  return { itens, carregando, erro, recarregar: carregar };
}