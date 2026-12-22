import { Alert } from 'react-native';
import { File } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { arquivoDoComprovante } from '@/src/services/arquivosService';

const MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  heic: 'image/heic',
  pdf: 'application/pdf',
};
const UTI: Record<string, string> = {
  jpg: 'public.jpeg',
  jpeg: 'public.jpeg',
  png: 'public.png',
  heic: 'public.heic',
  pdf: 'com.adobe.pdf',
};

function localizar(caminho: string) {
  const arquivo = arquivoDoComprovante(caminho);
  if (!arquivo.exists) {
    Alert.alert('Arquivo não encontrado', 'O arquivo deste comprovante não está mais no celular.');
    return null;
  }
  return arquivo;
}

// RF22: abre o menu de enviar (WhatsApp, Drive, e-mail...)
export async function compartilhar(caminho: string) {
  const arquivo = localizar(caminho);
  if (!arquivo) return;
  if (!(await Sharing.isAvailableAsync())) {
    Alert.alert('Compartilhamento indisponível', 'Este aparelho não permite compartilhar arquivos.');
    return;
  }
  const ext = caminho.split('.').pop()?.toLowerCase() ?? '';
  await Sharing.shareAsync(arquivo.uri, {
    mimeType: MIME[ext],
    UTI: UTI[ext],
    dialogTitle: 'Compartilhar comprovante',
  });
}

// RF21: tenta abrir direto em um app que leia o arquivo; se não der, abre o menu de compartilhar
export async function abrirCom(caminho: string) {
  const arquivo = localizar(caminho);
  if (!arquivo) return;
  try {
    if (await File.canPreview(arquivo)) {
      await File.preview(arquivo, { title: 'Comprovante' });
      return;
    }
  } catch {
    // sem app compatível: cai no compartilhamento
  }
  await compartilhar(caminho);
}