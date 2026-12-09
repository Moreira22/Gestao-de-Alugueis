import { Redirect, Stack } from 'expo-router';
import { useSessao } from '@/src/contexts/SessaoContext';

export default function AppLayout() {
  const { estado } = useSessao();

  if (estado === 'carregando') return null;
  if (estado !== 'logado') return <Redirect href="/login" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}