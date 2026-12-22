import { and, desc, eq, isNull } from 'drizzle-orm';
import { db } from '@/src/db/client';
import { comprovantes } from '@/src/db/schema';
import { agora, novoId } from '@/src/utils/id';

export type StatusComprovante = 'pago' | 'pendente' | 'atrasado';

export type NovoComprovante = {
  inquilinoId: string;
  dataReferencia: string;
  status: StatusComprovante;
  tipo: 'foto' | 'pdf';
  caminhoArquivo: string;
};

export const comprovantesRepository = {
  // RF19: do mais recente ao mais antigo
  async listarPorInquilino(usuarioId: string, inquilinoId: string) {
    return db
      .select()
      .from(comprovantes)
      .where(
        and(
          eq(comprovantes.usuarioId, usuarioId),
          eq(comprovantes.inquilinoId, inquilinoId),
          isNull(comprovantes.excluidoEm)
        )
      )
      .orderBy(desc(comprovantes.dataReferencia), desc(comprovantes.atualizadoEm));
  },

  async obter(usuarioId: string, id: string) {
    const [linha] = await db
      .select()
      .from(comprovantes)
      .where(
        and(
          eq(comprovantes.id, id),
          eq(comprovantes.usuarioId, usuarioId),
          isNull(comprovantes.excluidoEm)
        )
      )
      .limit(1);
    return linha ?? null;
  },

  async criar(usuarioId: string, dados: NovoComprovante) {
    await db.insert(comprovantes).values({
      id: novoId(),
      usuarioId,
      ...dados,
      atualizadoEm: agora(),
    });
  },

  // RF23
  async alterarStatus(usuarioId: string, id: string, status: StatusComprovante) {
    await db
      .update(comprovantes)
      .set({ status, atualizadoEm: agora() })
      .where(and(eq(comprovantes.id, id), eq(comprovantes.usuarioId, usuarioId)));
  },

  // RF24 (exclusão lógica, RN06)
  async excluir(usuarioId: string, id: string) {
    const t = agora();
    await db
      .update(comprovantes)
      .set({ excluidoEm: t, atualizadoEm: t })
      .where(and(eq(comprovantes.id, id), eq(comprovantes.usuarioId, usuarioId)));
  },
};