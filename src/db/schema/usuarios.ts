import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const usuarios = sqliteTable('usuarios', {
  id: text('id').primaryKey(),
  nome: text('nome'),
  email: text('email'),
  // Não usado na v1: o hash fica no armazenamento seguro do celular.
  senhaHash: text('senha_hash'),
  criadoEm: text('criado_em').notNull(),
  atualizadoEm: text('atualizado_em').notNull(),
});