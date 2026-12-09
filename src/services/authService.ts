import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import { pbkdf2Async } from '@noble/hashes/pbkdf2';
import { sha256 } from '@noble/hashes/sha256';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils';

const K = {
  usuarioId: 'auth.usuarioId',
  salt: 'auth.salt',
  hash: 'auth.hash',
  iteracoes: 'auth.iteracoes',
  tentativas: 'auth.tentativas',
  bloqueioAte: 'auth.bloqueioAte',
  biometria: 'auth.biometria',
};

// Se o login ficar lento (mais de ~1,5 s), reduza este número.
const ITERACOES = 50_000;
const MAX_TENTATIVAS = 5; // RN10
const BLOQUEIO_MS = 30_000; // RN10

export type ResultadoLogin =
  | { ok: true }
  | { ok: false; motivo: 'senha_incorreta'; tentativasRestantes: number }
  | { ok: false; motivo: 'bloqueado'; segundos: number };

async function derivar(senha: string, saltHex: string, iteracoes: number) {
  const bytes = await pbkdf2Async(sha256, senha, hexToBytes(saltHex), {
    c: iteracoes,
    dkLen: 32,
  });
  return bytesToHex(bytes);
}

function iguais(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

async function gravarCredenciais(senha: string) {
  const salt = bytesToHex(Crypto.getRandomBytes(16));
  const hash = await derivar(senha, salt, ITERACOES);
  await SecureStore.setItemAsync(K.salt, salt);
  await SecureStore.setItemAsync(K.hash, hash);
  await SecureStore.setItemAsync(K.iteracoes, String(ITERACOES));
}

export async function existeSenha() {
  return (await SecureStore.getItemAsync(K.hash)) !== null;
}

export async function usuarioIdAtual() {
  return SecureStore.getItemAsync(K.usuarioId);
}

// RF01: cria o usuário local e a senha (só no primeiro acesso)
export async function criarSenha(senha: string) {
  if (await existeSenha()) throw new Error('Já existe uma senha cadastrada.');
  await SecureStore.setItemAsync(K.usuarioId, Crypto.randomUUID());
  await gravarCredenciais(senha);
  await SecureStore.setItemAsync(K.tentativas, '0');
  await SecureStore.deleteItemAsync(K.bloqueioAte);
}

export async function segundosDeBloqueio() {
  const ate = Number((await SecureStore.getItemAsync(K.bloqueioAte)) ?? '0');
  const restante = Math.ceil((ate - Date.now()) / 1000);
  return restante > 0 ? restante : 0;
}

// RF02 + RN10
export async function verificarSenha(senha: string): Promise<ResultadoLogin> {
  const bloqueio = await segundosDeBloqueio();
  if (bloqueio > 0) return { ok: false, motivo: 'bloqueado', segundos: bloqueio };

  const [salt, hash, it] = await Promise.all([
    SecureStore.getItemAsync(K.salt),
    SecureStore.getItemAsync(K.hash),
    SecureStore.getItemAsync(K.iteracoes),
  ]);
  if (!salt || !hash) {
    return { ok: false, motivo: 'senha_incorreta', tentativasRestantes: MAX_TENTATIVAS };
  }

  const calculado = await derivar(senha, salt, Number(it) || ITERACOES);
  if (iguais(calculado, hash)) {
    await SecureStore.setItemAsync(K.tentativas, '0');
    await SecureStore.deleteItemAsync(K.bloqueioAte);
    return { ok: true };
  }

  const tentativas = Number((await SecureStore.getItemAsync(K.tentativas)) ?? '0') + 1;
  if (tentativas >= MAX_TENTATIVAS) {
    await SecureStore.setItemAsync(K.tentativas, '0');
    await SecureStore.setItemAsync(K.bloqueioAte, String(Date.now() + BLOQUEIO_MS));
    return { ok: false, motivo: 'bloqueado', segundos: BLOQUEIO_MS / 1000 };
  }
  await SecureStore.setItemAsync(K.tentativas, String(tentativas));
  return {
    ok: false,
    motivo: 'senha_incorreta',
    tentativasRestantes: MAX_TENTATIVAS - tentativas,
  };
}

// RF04
export async function alterarSenha(atual: string, nova: string): Promise<ResultadoLogin> {
  const r = await verificarSenha(atual);
  if (!r.ok) return r;
  await gravarCredenciais(nova);
  return { ok: true };
}

// ---- Biometria (RF03, RN11) ----
export async function biometriaDisponivel() {
  const [hardware, cadastrada] = await Promise.all([
    LocalAuthentication.hasHardwareAsync(),
    LocalAuthentication.isEnrolledAsync(),
  ]);
  return hardware && cadastrada;
}

export async function biometriaAtiva() {
  return (await SecureStore.getItemAsync(K.biometria)) === '1';
}

export async function definirBiometria(ativa: boolean) {
  await SecureStore.setItemAsync(K.biometria, ativa ? '1' : '0');
}

export async function autenticarComBiometria(mensagem = 'Confirme sua identidade') {
  const r = await LocalAuthentication.authenticateAsync({
    promptMessage: mensagem,
    cancelLabel: 'Usar senha',
    disableDeviceFallback: true,
  });
  return r.success;
}