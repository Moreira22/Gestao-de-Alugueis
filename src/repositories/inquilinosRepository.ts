import { and, asc, count, eq, isNull, sql } from 'drizzle-orm';
import { db } from '@/src/db/client';
import { comprovantes, inquilinos } from '@/src/db/schema';
import { agora, novoId } from '@/src/utils/id';
import type { Resultado } from '@/src/utils/resultado';

export type DadosInquilino = { nome: string; responsavel: string };

export const inquilinosRepository = {
  async listarPorImovel(usuarioId: string, imovelId: string) {
    const atrasado = sql<number>`exists(select 1 from comprovantes c where c.inquilino_id = inquilinos.id and c.status = 'atrasado' and c.excluido_em is null)`.mapWith(Boolean);

    return db
      .select({
        id: inquilinos.id,
        nome: inquilinos.nome,
        responsavel: inquilinos.responsavel,
        atrasado,
      })
      .from(inquilinos)
      .where(
        and(
          eq(inquilinos.usuarioId, usuarioId),
          eq(inquilinos.imovelId, imovelId),
          isNull(inquilinos.excluidoEm)
        )
      )
      .orderBy(asc(inquilinos.nome));
  },

  async obter(usuarioId: string, id: string) {
    const [linha] = await db
      .select()
      .from(inquilinos)
      .where(
        and(eq(inquilinos.id, id), eq(inquilinos.usuarioId, usuarioId), isNull(inquilinos.excluidoEm))
      )
      .limit(1);
    return linha ?? null;
  },

  async salvar(
    usuarioId: string,
    imovelId: string,
    id: string | null,
    dados: DadosInquilino
  ): Promise<Resultado> {
    const nome = dados.nome.trim();
    const responsavel = dados.responsavel.trim() || null;

    if (id) {
      await db
        .update(inquilinos)
        .set({ nome, responsavel, atualizadoEm: agora() })
        .where(and(eq(inquilinos.id, id), eq(inquilinos.usuarioId, usuarioId)));
    } else {
      await db.insert(inquilinos).values({
        id: novoId(),
        usuarioId,
        imovelId,
        nome,
        responsavel,
        atualizadoEm: agora(),
      });
    }
    return { ok: true };
  },

  async resumoExclusao(usuarioId: string, id: string) {
    const [comp] = await db
      .select({ n: count() })
      .from(comprovantes)
      .where(
        and(
          eq(comprovantes.usuarioId, usuarioId),
          eq(comprovantes.inquilinoId, id),
          isNull(comprovantes.excluidoEm)
        )
      );
    return { comprovantes: comp.n };
  },

  async excluir(usuarioId: string, id: string) {
    const t = agora();
    await db.transaction(async (tx) => {
      await tx
        .update(comprovantes)
        .set({ excluidoEm: t, atualizadoEm: t })
        .where(
          and(
            eq(comprovantes.usuarioId, usuarioId),
            eq(comprovantes.inquilinoId, id),
            isNull(comprovantes.excluidoEm)
          )
        );
      await tx
        .update(inquilinos)
        .set({ excluidoEm: t, atualizadoEm: t })
        .where(and(eq(inquilinos.id, id), eq(inquilinos.usuarioId, usuarioId)));
    });
  },
};