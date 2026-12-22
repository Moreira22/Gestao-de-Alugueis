import { comprovantesRepository, type StatusComprovante } from '@/src/repositories/comprovantesRepository';
import { inquilinosRepository } from '@/src/repositories/inquilinosRepository';
import {
  copiarParaPasta,
  removerArquivo,
  validarArquivo,
  type ArquivoEscolhido,
} from '@/src/services/arquivosService';
import type { Resultado } from '@/src/utils/resultado';

export async function adicionarComprovante(
  usuarioId: string,
  inquilinoId: string,
  arquivo: ArquivoEscolhido,
  dataReferencia: string,
  status: StatusComprovante
): Promise<Resultado> {
  const erro = validarArquivo(arquivo);
  if (erro) return { ok: false, erro };

  const inquilino = await inquilinosRepository.obter(usuarioId, inquilinoId);
  if (!inquilino) return { ok: false, erro: 'Inquilino não encontrado.' };

  // 1) copia o arquivo. Se falhar, nada foi gravado.
  let caminho: string;
  try {
    caminho = await copiarParaPasta(usuarioId, inquilino.imovelId, inquilinoId, arquivo);
  } catch {
    return { ok: false, erro: 'Não foi possível salvar o arquivo. Tente de novo.' };
  }

  // 2) grava o registro. Se falhar, desfaz a cópia.
  try {
    await comprovantesRepository.criar(usuarioId, {
      inquilinoId,
      dataReferencia,
      status,
      tipo: arquivo.tipo,
      caminhoArquivo: caminho,
    });
  } catch {
    removerArquivo(caminho);
    return { ok: false, erro: 'Não foi possível salvar o comprovante. Tente de novo.' };
  }
  return { ok: true };
}