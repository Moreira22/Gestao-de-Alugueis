import { Redirect, Stack } from 'expo-router';
import { sessao } from '@/src/contexts/sessao';

export default function AppLayout() {
  if (!sessao.estaLogado()) {
    return <Redirect href="/login" />;
  }
  return <Stack screenOptions={{ headerShown: false }} />;
}