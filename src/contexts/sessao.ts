// Temporário: será trocado pela sessão real na Sprint 1.
let logado = false;

export const sessao = {
  estaLogado: () => logado,
  entrar: () => {
    logado = true;
  },
  sair: () => {
    logado = false;
  },
};