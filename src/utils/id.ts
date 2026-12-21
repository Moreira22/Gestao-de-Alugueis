import * as Crypto from 'expo-crypto';

export const novoId = () => Crypto.randomUUID();
export const agora = () => new Date().toISOString();