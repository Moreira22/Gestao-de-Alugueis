import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import * as auth from '@/src/services/authService';
import type { ResultadoLogin } from '@/src/services/authService';

type Estado = 'carregando' | 'semSenha' | 'deslogado' | 'logado';
type ResultadoBiometria = 'ok' | 'indisponivel' | 'cancelado' | 'nao_logado';

type Sessao = {
  estado: Estado;
  biometria: { disponivel: boolean; ativa: boolean };
  criarSenha: (senha: string) => Promise<void>;
  entrar: (senha: string) => Promise<ResultadoLogin>;
  entrarComBiometria: () => Promise<boolean>;
  alterarSenha: (atual: string, nova: string) => Promise<ResultadoLogin>;
  definirBiometria: (ativar: boolean) => Promise<ResultadoBiometria>;
  segundosDeBloqueio: () => Promise<number>;
  sair: () => void;
};

const SessaoContext = createContext<Sessao | null>(null);

export function SessaoProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>('carregando');
  const [biometria, setBiometria] = useState({ disponivel: false, ativa: false });

  useEffect(() => {
    (async () => {
      try {
        const [temSenha, disponivel, ativa] = await Promise.all([
          auth.existeSenha(),
          auth.biometriaDisponivel(),
          auth.biometriaAtiva(),
        ]);
        setBiometria({ disponivel, ativa: ativa && disponivel });
        setEstado(temSenha ? 'deslogado' : 'semSenha');
      } catch {
        setEstado('deslogado');
      }
    })();
  }, []);

  async function criarSenha(senha: string) {
    await auth.criarSenha(senha);
    setEstado('logado');
  }

  async function entrar(senha: string) {
    const r = await auth.verificarSenha(senha);
    if (r.ok) setEstado('logado');
    return r;
  }

  async function entrarComBiometria() {
    if (!biometria.disponivel || !biometria.ativa) return false;
    const ok = await auth.autenticarComBiometria('Entrar no app');
    if (ok) setEstado('logado');
    return ok;
  }

  async function definirBiometria(ativar: boolean): Promise<ResultadoBiometria> {
    // RN11: só depois de entrar com a senha
    if (estado !== 'logado') return 'nao_logado';
    if (!ativar) {
      await auth.definirBiometria(false);
      setBiometria((b) => ({ ...b, ativa: false }));
      return 'ok';
    }
    if (!biometria.disponivel) return 'indisponivel';
    const ok = await auth.autenticarComBiometria('Confirme para ativar a entrada com digital');
    if (!ok) return 'cancelado';
    await auth.definirBiometria(true);
    setBiometria((b) => ({ ...b, ativa: true }));
    return 'ok';
  }

  const valor: Sessao = {
    estado,
    biometria,
    criarSenha,
    entrar,
    entrarComBiometria,
    alterarSenha: auth.alterarSenha,
    definirBiometria,
    segundosDeBloqueio: auth.segundosDeBloqueio,
    sair: () => setEstado('deslogado'),
  };

  return <SessaoContext.Provider value={valor}>{children}</SessaoContext.Provider>;
}

export function useSessao() {
  const ctx = useContext(SessaoContext);
  if (!ctx) throw new Error('useSessao precisa estar dentro do SessaoProvider.');
  return ctx;
}