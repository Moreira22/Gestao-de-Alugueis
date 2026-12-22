import '@/global.css';

import { useEffect } from 'react';
import { View } from 'react-native';
import { NAV_THEME } from '@/lib/theme';
import { ThemeProvider } from 'expo-router/react-navigation';
import { PortalHost } from '@rn-primitives/portal';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { Text } from '@/components/ui/text';
import { db } from '@/src/db/client';
import migrations from '@/src/db/migrations/migrations';
import { SessaoProvider } from '@/src/contexts/SessaoContext';
import { criarPastaBase } from '@/src/services/arquivosService';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export default function RootLayout() {
  const { colorScheme, setColorScheme } = useColorScheme();
  const { success, error } = useMigrations(db, migrations);

  useEffect(() => {
    setColorScheme('light');
  }, []);

  // RF25: cria a pasta base de comprovantes na primeira abertura
  useEffect(() => {
    if (!success) return;
    try {
      criarPastaBase();
    } catch (e) {
      console.warn('Não foi possível criar a pasta de comprovantes', e);
    }
  }, [success]);

  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-background p-6">
        <Text className="text-center text-destructive">
          Não foi possível preparar o banco de dados: {error.message}
        </Text>
      </View>
    );
  }
  if (!success) return null;

  return (
    <ThemeProvider value={NAV_THEME[colorScheme ?? 'light']}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <SessaoProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="login" />
          <Stack.Screen name="(app)" />
        </Stack>
      </SessaoProvider>
      <PortalHost />
    </ThemeProvider>
  );
}