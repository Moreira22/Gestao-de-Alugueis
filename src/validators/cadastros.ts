import { z } from 'zod';

export const imovelSchema = z.object({
  tipo: z.enum(['casa', 'apartamento']),
  numero: z.string().trim().min(1, 'Informe o número.').max(20, 'Use no máximo 20 caracteres.'),
  nome: z.string().trim().max(60, 'Use no máximo 60 caracteres.'),
});

export const inquilinoSchema = z.object({
  nome: z.string().trim().min(1, 'Informe o nome.').max(80, 'Use no máximo 80 caracteres.'),
  responsavel: z.string().trim().max(80, 'Use no máximo 80 caracteres.'),
});

export type ImovelForm = z.infer<typeof imovelSchema>;
export type InquilinoForm = z.infer<typeof inquilinoSchema>;