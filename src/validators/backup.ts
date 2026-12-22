import { z } from 'zod';

const id = z.string().min(1);

export const backupSchema = z.object({
  app: z.literal('alugueis'),
  versao: z.literal(1),
  criadoEm: z.string(),
  imoveis: z.array(
    z.object({
      id,
      tipo: z.enum(['casa', 'apartamento']),
      numero: z.string(),
      nome: z.string().nullable(),
      atualizadoEm: z.string(),
    })
  ),
  inquilinos: z.array(
    z.object({
      id,
      imovelId: id,
      nome: z.string(),
      responsavel: z.string().nullable(),
      atualizadoEm: z.string(),
    })
  ),
  comprovantes: z.array(
    z.object({
      id,
      inquilinoId: id,
      dataReferencia: z.string(),
      status: z.enum(['pago', 'pendente', 'atrasado']),
      tipo: z.enum(['foto', 'pdf']),
      // formato: imovelId/inquilinoId/arquivo.ext (sem '..', para evitar caminhos maliciosos)
      caminhoArquivo: z
        .string()
        .regex(/^[\w-]+\/[\w-]+\/[\w.-]+$/)
        .refine((p) => !p.includes('..')),
      atualizadoEm: z.string(),
    })
  ),
});

export type Backup = z.infer<typeof backupSchema>;