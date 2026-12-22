import { and, eq, isNull } from 'drizzle-orm';
import { db } from '@/src/db/client';
import { comprovantes, imoveis, inquilinos } from '@/src/db/schema';
import type { Backup } from '@/src/validators/backup';

function lotes<T>(lista: T[], tamanho = 50): T[][] {
  const partes: T[][] = [];
  for (let i = 0; i < lista.length; i += tamanho) partes.push(lista.slice(i, i + tamanho));
  return partes;
}

export const backupRepository = {
  // Só o que está ativo (não excluído) entra no backup
  async coletar(usuarioId: string) {
    const [im, inq, comp] = await Promise.all([
      db
        .select()
        .from(imoveis)
        .where(and(eq(imoveis.usuarioId, usuarioId), isNull(imoveis.excluidoEm))),
      db
        .select()
        .from(inquilinos)
        .where(and(eq(inquilinos.usuarioId, usuarioId), isNull(inquilinos.excluidoEm))),
      db
        .select()
        .from(comprovantes)
        .where(and(eq(comprovantes.usuarioId, usuarioId), isNull(comprovantes.excluidoEm))),
    ]);
    return { imoveis: im, inquilinos: inq, comprovantes: comp };
  },

  // Substitui TODOS os dados do usuário pelos do backup, em uma única transação
  async substituir(usuarioId: string, b: Backup) {
    await db.transaction(async (tx) => {
      await tx.delete(comprovantes).where(eq(comprovantes.usuarioId, usuarioId));
      await tx.delete(inquilinos).where(eq(inquilinos.usuarioId, usuarioId));
      await tx.delete(imoveis).where(eq(imoveis.usuarioId, usuarioId));

      for (const parte of lotes(b.imoveis)) {
        await tx
          .insert(imoveis)
          .values(parte.map((i) => ({ ...i, usuarioId, excluidoEm: null })));
      }
      for (const parte of lotes(b.inquilinos)) {
        await tx
          .insert(inquilinos)
          .values(parte.map((i) => ({ ...i, usuarioId, excluidoEm: null })));
      }
      for (const parte of lotes(b.comprovantes)) {
        await tx.insert(comprovantes).values(
          parte.map((c) => ({
            ...c,
            usuarioId,
            // refaz o caminho para o usuário atual (RN07)
            caminhoArquivo: `comprovantes/${usuarioId}/${c.caminhoArquivo}`,
            excluidoEm: null,
          }))
        );
      }
    });
  },
};