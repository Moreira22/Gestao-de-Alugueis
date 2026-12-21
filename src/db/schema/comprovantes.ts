import { index, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { usuarios } from './usuarios';
import { inquilinos } from './inquilinos';

export const comprovantes = sqliteTable(
  'comprovantes',
  {
    id: text('id').primaryKey(),
    usuarioId: text('usuario_id').notNull().references(() => usuarios.id),
    inquilinoId: text('inquilino_id').notNull().references(() => inquilinos.id),
    dataReferencia: text('data_referencia').notNull(),
    status: text('status', { enum: ['pago', 'pendente', 'atrasado'] }).notNull(),
    tipo: text('tipo', { enum: ['foto', 'pdf'] }).notNull(),
    caminhoArquivo: text('caminho_arquivo').notNull(),
    atualizadoEm: text('atualizado_em').notNull(),
    excluidoEm: text('excluido_em'),
  },
  (t) => [index('comprovantes_inquilino_idx').on(t.inquilinoId, t.dataReferencia)]
);