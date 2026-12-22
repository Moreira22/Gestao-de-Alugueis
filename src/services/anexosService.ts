import { Alert, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import type { ArquivoEscolhido } from '@/src/services/arquivosService';

function deAsset(a: ImagePicker.ImagePickerAsset): ArquivoEscolhido {
  return {
    uri: a.uri,
    nome: a.fileName ?? a.uri.split('/').pop() ?? 'foto.jpg',
    tipo: 'foto',
    tamanho: a.fileSize ?? null,
  };
}

// RF15
export async function tirarFoto(): Promise<ArquivoEscolhido | null> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) {
    Alert.alert(
      'Permissão da câmera negada',
      'Para tirar fotos dos comprovantes, permita o uso da câmera nas configurações do celular.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Abrir configurações', onPress: () => Linking.openSettings() },
      ]
    );
    return null;
  }
  const r = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 });
  return r.canceled ? null : deAsset(r.assets[0]);
}

// RF16
export async function escolherDaGaleria(): Promise<ArquivoEscolhido | null> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
  return r.canceled ? null : deAsset(r.assets[0]);
}

// RF17
export async function escolherPdf(): Promise<ArquivoEscolhido | null> {
  const r = await DocumentPicker.getDocumentAsync({
    type: 'application/pdf',
    copyToCacheDirectory: true,
  });
  if (r.canceled) return null;
  const a = r.assets[0];
  return { uri: a.uri, nome: a.name, tipo: 'pdf', tamanho: a.size ?? null };
}