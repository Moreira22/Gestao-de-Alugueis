import { Redirect, Stack } from 'expo-router';
import { useSessao } from '@/src/contexts/SessaoContext';

export default function AppLayout() {
  const { estado, usuarioId } = useSessao();

  if (estado === 'carregando') return null;
  if (estado !== 'logado') return <Redirect href="/login" />;
  if (!usuarioId) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="novo-imovel" options={{ presentation: 'modal' }} />
      <Stack.Screen name="novo-inquilino" options={{ presentation: 'modal' }} />
      <Stack.Screen name="novo-comprovante" options={{ presentation: 'modal' }} />
    </Stack>
  );
}