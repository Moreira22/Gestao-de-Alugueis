import { sql } from 'drizzle-orm';
import { index, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { usuarios } from './usuarios';

export const imoveis = sqliteTable(
  'imoveis',
  {
    id: text('id').primaryKey(),
    usuarioId: text('usuario_id').notNull().references(() => usuarios.id),
    tipo: text('tipo', { enum: ['casa', 'apartamento'] }).notNull(),
    numero: text('numero').notNull(),
    nome: text('nome'),
    atualizadoEm: text('atualizado_em').notNull(),
    excluidoEm: text('excluido_em'),
  },
  (t) => [
    index('imoveis_usuario_idx').on(t.usuarioId),
    // RN02: sem repetir tipo + número entre imóveis ativos
    uniqueIndex('imoveis_unico_ativo')
      .on(t.usuarioId, t.tipo, t.numero)
      .where(sql`${t.excluidoEm} is null`),
  ]
);