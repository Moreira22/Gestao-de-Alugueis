import { db } from '@/src/db/client';
import { usuarios } from '@/src/db/schema';
import { agora } from '@/src/utils/id';

export const usuariosRepository = {
  // Cria a linha do usuário local (mesmo id guardado na Sprint 1), se ainda não existir
  async garantir(id: string) {
    const t = agora();
    await db.insert(usuarios).values({ id, criadoEm: t, atualizadoEm: t }).onConflictDoNothing();
  },
};