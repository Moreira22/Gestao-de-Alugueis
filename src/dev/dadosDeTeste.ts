import { and, eq, inArray } from 'drizzle-orm';
import { db } from '@/src/db/client';
import { comprovantes, imoveis, inquilinos } from '@/src/db/schema';
import { agora, novoId } from '@/src/utils/id';

const NUMERO = 'TESTE';
const STATUS = ['pago', 'pendente', 'atrasado'] as const;

// Só para testes de desempenho. Cria "Casa TESTE", um inquilino e N comprovantes.
export async function gerarDadosDeTeste(
  usuarioId: string,
  quantidade = 1000
): Promise<{ ok: true } | { ok: false; erro: string }> {
  const existente = await db
    .select({ id: imoveis.id })
    .from(imoveis)
    .where(and(eq(imoveis.usuarioId, usuarioId), eq(imoveis.numero, NUMERO)))
    .limit(1);
  if (existente.length > 0) {
    return { ok: false, erro: 'Os dados de teste já existem. Apague-os antes de gerar de novo.' };
  }

  const imovelId = novoId();
  const inquilinoId = novoId();
  const t = agora();

  await db.transaction(async (tx) => {
    await tx.insert(imoveis).values({
      id: imovelId,
      usuarioId,
      tipo: 'casa',
      numero: NUMERO,
      nome: 'Dados de teste',
      atualizadoEm: t,
    });
    await tx.insert(inquilinos).values({
      id: inquilinoId,
      usuarioId,
      imovelId,
      nome: 'Inquilino de teste',
      responsavel: null,
      atualizadoEm: t,
    });

    for (let inicio = 0; inicio < quantidade; inicio += 50) {
      const linhas = [];
      for (let i = inicio; i < Math.min(inicio + 50, quantidade); i++) {
        const mes = new Date(2000, i, 1);
        linhas.push({
          id: novoId(),
          usuarioId,
          inquilinoId,
          dataReferencia: `${mes.getFullYear()}-${String(mes.getMonth() + 1).padStart(2, '0')}-01`,
          status: STATUS[i % 3],
          tipo: i % 2 === 0 ? ('foto' as const) : ('pdf' as const),
          caminhoArquivo: 'comprovantes/teste/inexistente',
          atualizadoEm: t,
        });
      }
      await tx.insert(comprovantes).values(linhas);
    }
  });
  return { ok: true };
}

export async function apagarDadosDeTeste(usuarioId: string) {
  const [imovel] = await db
    .select({ id: imoveis.id })
    .from(imoveis)
    .where(and(eq(imoveis.usuarioId, usuarioId), eq(imoveis.numero, NUMERO)))
    .limit(1);
  if (!imovel) return;

  await db.transaction(async (tx) => {
    const inqs = tx
      .select({ id: inquilinos.id })
      .from(inquilinos)
      .where(eq(inquilinos.imovelId, imovel.id));
    await tx.delete(comprovantes).where(inArray(comprovantes.inquilinoId, inqs));
    await tx.delete(inquilinos).where(eq(inquilinos.imovelId, imovel.id));
    await tx.delete(imoveis).where(eq(imoveis.id, imovel.id));
  });
}