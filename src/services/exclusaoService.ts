import { Alert } from 'react-native';
import { imoveisRepository } from '@/src/repositories/imoveisRepository';
import { inquilinosRepository } from '@/src/repositories/inquilinosRepository';
import { mensagemCascata, plural, tituloImovel, type TipoImovel } from '@/src/utils/texto';

function confirmar(titulo: string, mensagem: string, aoConfirmar: () => void | Promise<void>) {
  Alert.alert(titulo, mensagem, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Excluir', style: 'destructive', onPress: () => void aoConfirmar() },
  ]);
}

export async function pedirExclusaoImovel(
  usuarioId: string,
  imovel: { id: string; tipo: TipoImovel; numero: string },
  aoExcluir: () => void
) {
  const r = await imoveisRepository.resumoExclusao(usuarioId, imovel.id);
  confirmar(`Excluir ${tituloImovel(imovel)}?`, mensagemCascata(r.inquilinos, r.comprovantes), async () => {
    await imoveisRepository.excluir(usuarioId, imovel.id);
    aoExcluir();
  });
}

export async function pedirExclusaoInquilino(
  usuarioId: string,
  inquilino: { id: string; nome: string },
  aoExcluir: () => void
) {
  const r = await inquilinosRepository.resumoExclusao(usuarioId, inquilino.id);
  const mensagem =
    r.comprovantes > 0
      ? `Também serão excluídos: ${plural(r.comprovantes, 'comprovante', 'comprovantes')}.`
      : 'Ele não tem comprovantes.';
  confirmar(`Excluir ${inquilino.nome}?`, mensagem, async () => {
    await inquilinosRepository.excluir(usuarioId, inquilino.id);
    aoExcluir();
  });
}