import { index, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { usuarios } from './usuarios';
import { imoveis } from './imoveis';

export const inquilinos = sqliteTable(
  'inquilinos',
  {
    id: text('id').primaryKey(),
    usuarioId: text('usuario_id').notNull().references(() => usuarios.id),
    imovelId: text('imovel_id').notNull().references(() => imoveis.id),
    nome: text('nome').notNull(),
    responsavel: text('responsavel'),
    atualizadoEm: text('atualizado_em').notNull(),
    excluidoEm: text('excluido_em'),
  },
  (t) => [index('inquilinos_imovel_idx').on(t.imovelId)]
);