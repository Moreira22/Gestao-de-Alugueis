import { z } from 'zod';

export const SENHA_MIN = 6;

const senhaNova = z
  .string()
  .min(SENHA_MIN, `A senha precisa ter pelo menos ${SENHA_MIN} caracteres.`);

export const criarSenhaSchema = z
  .object({
    senha: senhaNova,
    confirmacao: z.string().min(1, 'Repita a senha.'),
  })
  .refine((d) => d.senha === d.confirmacao, {
    message: 'As senhas não são iguais.',
    path: ['confirmacao'],
  });

export const entrarSchema = z.object({
  senha: z.string().min(1, 'Digite a senha.'),
});

export const alterarSenhaSchema = z
  .object({
    atual: z.string().min(1, 'Digite a senha atual.'),
    nova: senhaNova,
    confirmacao: z.string().min(1, 'Repita a nova senha.'),
  })
  .refine((d) => d.nova === d.confirmacao, {
    message: 'As senhas não são iguais.',
    path: ['confirmacao'],
  })
  .refine((d) => d.nova !== d.atual, {
    message: 'A nova senha deve ser diferente da atual.',
    path: ['nova'],
  });

export type CriarSenhaDados = z.infer<typeof criarSenhaSchema>;
export type EntrarDados = z.infer<typeof entrarSchema>;
export type AlterarSenhaDados = z.infer<typeof alterarSenhaSchema>;