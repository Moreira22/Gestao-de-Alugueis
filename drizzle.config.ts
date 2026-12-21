import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'sqlite',
  driver: 'expo',
  schema: [
    './src/db/schema/usuarios.ts',
    './src/db/schema/imoveis.ts',
    './src/db/schema/inquilinos.ts',
    './src/db/schema/comprovantes.ts',
  ],
  out: './src/db/migrations',
});
