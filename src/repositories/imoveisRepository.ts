import { and, asc, count, eq, inArray, isNull, like, ne, or, sql } from 'drizzle-orm';
import { db } from '@/src/db/client';
import { comprovantes, imoveis, inquilinos } from '@/src/db/schema';
import { agora, novoId } from '@/src/utils/id';
import type { Resultado } from '@/src/utils/resultado';
import type { TipoImovel } from '@/src/utils/texto';

export type DadosImovel = { tipo: TipoImovel; numero: string; nome: string };

export const imoveisRepository = {
  async listar(usuarioId: string, busca = '') {
    const termo = busca.trim();
    const qtdInquilinos = sql<number>`(select count(*) from inquilinos i where i.imovel_id = imoveis.id and i.excluido_em is null)`.mapWith(Number);

    return db
      .select({
        id: imoveis.id,
        tipo: imoveis.tipo,
        numero: imoveis.numero,
        nome: imoveis.nome,
        qtdInquilinos,
      })
      .from(imoveis)
      .where(
        and(
          eq(imoveis.usuarioId, usuarioId),
          isNull(imoveis.excluidoEm),
          termo
            ? or(like(imoveis.numero, `%${termo}%`), like(imoveis.nome, `%${termo}%`))
            : undefined
        )
      )
      .orderBy(asc(imoveis.tipo), sql`cast(${imoveis.numero} as integer)`, asc(imoveis.numero));
  },

  async obter(usuarioId: string, id: string) {
    const [linha] = await db
      .select()
      .from(imoveis)
      .where(and(eq(imoveis.id, id), eq(imoveis.usuarioId, usuarioId), isNull(imoveis.excluidoEm)))
      .limit(1);
    return linha ?? null;
  },

  async salvar(usuarioId: string, id: string | null, dados: DadosImovel): Promise<Resultado> {
    const numero = dados.numero.trim();
    const nome = dados.nome.trim() || null;

    const repetido = await db
      .select({ id: imoveis.id })
      .from(imoveis)
      .where(
        and(
          eq(imoveis.usuarioId, usuarioId),
          eq(imoveis.tipo, dados.tipo),
          eq(imoveis.numero, numero),
          isNull(imoveis.excluidoEm),
          id ? ne(imoveis.id, id) : undefined
        )
      )
      .limit(1);
    if (repetido.length > 0) {
      return { ok: false, erro: 'Já existe um imóvel com esse tipo e número.' };
    }

    if (id) {
      await db
        .update(imoveis)
        .set({ tipo: dados.tipo, numero, nome, atualizadoEm: agora() })
        .where(and(eq(imoveis.id, id), eq(imoveis.usuarioId, usuarioId)));
    } else {
      await db.insert(imoveis).values({
        id: novoId(),
        usuarioId,
        tipo: dados.tipo,
        numero,
        nome,
        atualizadoEm: agora(),
      });
    }
    return { ok: true };
  },

  // Para a mensagem de confirmação (RN06)
  async resumoExclusao(usuarioId: string, id: string) {
    const doImovel = db
      .select({ id: inquilinos.id })
      .from(inquilinos)
      .where(and(eq(inquilinos.imovelId, id), eq(inquilinos.usuarioId, usuarioId)));

    const [inq] = await db
      .select({ n: count() })
      .from(inquilinos)
      .where(
        and(eq(inquilinos.imovelId, id), eq(inquilinos.usuarioId, usuarioId), isNull(inquilinos.excluidoEm))
      );
    const [comp] = await db
      .select({ n: count() })
      .from(comprovantes)
      .where(
        and(
          eq(comprovantes.usuarioId, usuarioId),
          isNull(comprovantes.excluidoEm),
          inArray(comprovantes.inquilinoId, doImovel)
        )
      );
    return { inquilinos: inq.n, comprovantes: comp.n };
  },

  // Exclusão lógica em cascata (RN06)
  async excluir(usuarioId: string, id: string) {
    const t = agora();
    await db.transaction(async (tx) => {
      const doImovel = tx
        .select({ id: inquilinos.id })
        .from(inquilinos)
        .where(and(eq(inquilinos.imovelId, id), eq(inquilinos.usuarioId, usuarioId)));

      await tx
        .update(comprovantes)
        .set({ excluidoEm: t, atualizadoEm: t })
        .where(
          and(
            eq(comprovantes.usuarioId, usuarioId),
            isNull(comprovantes.excluidoEm),
            inArray(comprovantes.inquilinoId, doImovel)
          )
        );
      await tx
        .update(inquilinos)
        .set({ excluidoEm: t, atualizadoEm: t })
        .where(
          and(eq(inquilinos.imovelId, id), eq(inquilinos.usuarioId, usuarioId), isNull(inquilinos.excluidoEm))
        );
      await tx
        .update(imoveis)
        .set({ excluidoEm: t, atualizadoEm: t })
        .where(and(eq(imoveis.id, id), eq(imoveis.usuarioId, usuarioId)));
    });
  },
};