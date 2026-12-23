import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { Cabecalho } from '@/src/components/Cabecalho';
import { useSessao } from '@/src/contexts/SessaoContext';
import { apagarDadosDeTeste, gerarDadosDeTeste } from '@/src/dev/dadosDeTeste';
import {
    aplicarBackup,
    escolherArquivoDeBackup,
    exportarBackup,
    lerBackup,
} from '@/src/services/backupService';
import { dataCurta } from '@/src/utils/datas';
import { plural } from '@/src/utils/texto';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

type Ocupado = 'exportando' | 'importando' | null;

function confirmar(titulo: string, mensagem: string): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      titulo,
      mensagem,
      [
        { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
        { text: 'Importar', style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    );
  });
}

function Linha(props: { rotulo: string; onPress: () => void; desativada?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={props.desativada}
      onPress={props.onPress}
      className={`min-h-[52px] flex-row items-center justify-between rounded-[14px] border border-border bg-card px-4 ${
        props.desativada ? 'opacity-50' : ''
      }`}>
      <Text>{props.rotulo}</Text>
      <Text className="text-muted-foreground">›</Text>
    </Pressable>
  );
}

export default function Configuracoes() {
  const router = useRouter();
  const { usuarioId, biometria, definirBiometria, sair } = useSessao();
  const [ocupado, setOcupado] = useState<Ocupado>(null);

  async function alternarBiometria(ativar: boolean) {
    const r = await definirBiometria(ativar);
    if (r === 'indisponivel') {
      Alert.alert(
        'Biometria indisponível',
        'Cadastre uma digital ou rosto nas configurações do celular e tente de novo.'
      );
    }
  }

  async function exportar() {
    if (!usuarioId || ocupado) return;
    setOcupado('exportando');
    try {
      const r = await exportarBackup(usuarioId);
      if (!r.ok) {
        Alert.alert('Não foi possível exportar', r.erro);
      } else if (r.semArquivo > 0) {
        Alert.alert(
          'Backup criado',
          `${plural(r.semArquivo, 'comprovante estava', 'comprovantes estavam')} sem o arquivo no celular e entrou só com os dados.`
        );
      }
    } catch {
      Alert.alert('Não foi possível exportar', 'Tente de novo.');
    } finally {
      setOcupado(null);
    }
  }
  async function gerarTeste() {
    if (!usuarioId) return;
    const r = await gerarDadosDeTeste(usuarioId, 1000);
    Alert.alert(
      'Dados de teste',
      r.ok ? 'Criados: "Casa TESTE" com 1 inquilino e 1.000 comprovantes.' : r.erro
    );
  }

  async function apagarTeste() {
    if (!usuarioId) return;
    await apagarDadosDeTeste(usuarioId);
    Alert.alert('Dados de teste', 'Dados de teste apagados.');
  }

  async function importar() {
    if (!usuarioId || ocupado) return;
    setOcupado('importando');
    try {
      const escolha = await escolherArquivoDeBackup();
      if (!escolha) return;
      if (!escolha.ok) {
        Alert.alert('Arquivo não aceito', escolha.erro);
        return;
      }

      const leitura = await lerBackup(escolha.uri);
      if (!leitura.ok) {
        Alert.alert('Backup inválido', leitura.erro);
        return;
      }
      const { backup } = leitura.lido;

      const resumo = [
        plural(backup.imoveis.length, 'imóvel', 'imóveis'),
        plural(backup.inquilinos.length, 'inquilino', 'inquilinos'),
        plural(backup.comprovantes.length, 'comprovante', 'comprovantes'),
      ].join(', ');

      const aceitou = await confirmar(
        'Importar este backup?',
        `Backup de ${dataCurta(backup.criadoEm)}: ${resumo}.\n\nIsso substitui todos os dados atuais. Continuar?`
      );
      if (!aceitou) return;

      const r = await aplicarBackup(usuarioId, leitura.lido);
      if (!r.ok) {
        Alert.alert('Importação', r.erro);
        return;
      }
      Alert.alert(
        'Backup restaurado',
        r.semArquivo > 0
          ? `${plural(r.semArquivo, 'comprovante ficou', 'comprovantes ficaram')} sem arquivo, porque ele não estava no backup.`
          : 'Seus dados e comprovantes foram restaurados.',
        [{ text: 'OK', onPress: () => router.replace('/') }]
      );
    } catch {
      Alert.alert('Não foi possível importar', 'Seus dados não foram alterados.');
    } finally {
      setOcupado(null);
    }
  }

  {
    __DEV__ ? (
      <>
        <Linha rotulo="[Teste] Gerar 1.000 comprovantes" onPress={gerarTeste} />
        <Linha rotulo="[Teste] Apagar dados de teste" onPress={apagarTeste} />
      </>
    ) : null;
    }
    
  function sairDoApp() {
    sair();
    router.replace('/login');
  }

  return (
    <View className="flex-1 bg-background">
      <Cabecalho titulo="Configurações" subtitulo="Segurança e dados" voltarPara="Imóveis" />
      <View className="gap-2.5 p-4">
        <Linha rotulo="Alterar senha" onPress={() => router.push('/alterar-senha')} />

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

        <Linha
          rotulo={ocupado === 'exportando' ? 'Preparando o backup…' : 'Exportar backup'}
          onPress={exportar}
          desativada={ocupado !== null}
        />
        <Linha
          rotulo={ocupado === 'importando' ? 'Lendo o backup…' : 'Importar backup'}
          onPress={importar}
          desativada={ocupado !== null}
        />

        <Button variant="outline" className="mt-4 h-[52px] border-destructive" onPress={sairDoApp}>
          <Text className="text-destructive">Sair do app</Text>
        </Button>
      </View>
    </View>
  );
}
