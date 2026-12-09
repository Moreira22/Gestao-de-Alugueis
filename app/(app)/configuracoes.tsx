import { Alert, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { Cabecalho } from '@/src/components/Cabecalho';
import { useSessao } from '@/src/contexts/SessaoContext';

export default function Configuracoes() {
  const router = useRouter();
  const { biometria, definirBiometria, sair } = useSessao();

  async function alternarBiometria(ativar: boolean) {
    const r = await definirBiometria(ativar);
    if (r === 'indisponivel') {
      Alert.alert(
        'Biometria indisponível',
        'Cadastre uma digital ou rosto nas configurações do celular e tente de novo.'
      );
    }
  }

  function sairDoApp() {
    sair();
    router.replace('/login');
  }

  return (
    <View className="flex-1 bg-background">
      <Cabecalho titulo="Configurações" subtitulo="Segurança e dados" voltarPara="Imóveis" />
      <View className="gap-2.5 p-4">
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/alterar-senha')}
          className="min-h-[52px] flex-row items-center justify-between rounded-[14px] border border-border bg-card px-4"
        >
          <Text>Alterar senha</Text>
          <Text className="text-muted-foreground">›</Text>
        </Pressable>

        <View className="min-h-[52px] flex-row items-center justify-between rounded-[14px] border border-border bg-card px-4 py-2">
          <View className="flex-1 pr-3">
            <Text>Entrar com digital</Text>
            {!biometria.disponivel ? (
              <Text className="text-xs text-muted-foreground">
                Cadastre uma digital ou rosto no celular para usar.
              </Text>
            ) : null}
          </View>
          <Switch
            checked={biometria.ativa}
            onCheckedChange={alternarBiometria}
            disabled={!biometria.disponivel && !biometria.ativa}
          />
        </View>

        <Button variant="outline" className="mt-4 h-[52px] border-destructive" onPress={sairDoApp}>
          <Text className="text-destructive">Sair do app</Text>
        </Button>
      </View>
    </View>
  );
}