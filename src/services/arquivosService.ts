import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as Crypto from 'expo-crypto';

export const LIMITE_BYTES = 20 * 1024 * 1024; // RN13: 20 MB
const RAIZ = 'comprovantes';
const EXT_FOTO = ['jpg', 'jpeg', 'png', 'heic'];

export type ArquivoEscolhido = {
  uri: string;
  nome: string;
  tipo: 'foto' | 'pdf';
  tamanho: number | null;
};

// RF25: cria a pasta base na primeira abertura (se já existir, não faz nada)
export function criarPastaBase() {
  const raiz = new Directory(Paths.document, RAIZ);
  if (!raiz.exists) raiz.create({ intermediates: true });
}

function extensaoDe(texto: string) {
  const m = /\.([a-z0-9]+)$/i.exec(texto.split('?')[0]);
  return m ? m[1].toLowerCase() : '';
}

export function extensaoDoArquivo(a: ArquivoEscolhido) {
  if (a.tipo === 'pdf') return 'pdf';
  return extensaoDe(a.nome) || extensaoDe(a.uri) || 'jpg';
}

function tamanhoReal(uri: string): number | null {
  try {
    return new File(uri).size ?? null;
  } catch {
    return null;
  }
}

// Devolve a mensagem de erro, ou null se o arquivo é válido
export function validarArquivo(a: ArquivoEscolhido): string | null {
  if (a.tipo === 'foto' && !EXT_FOTO.includes(extensaoDoArquivo(a))) {
    return 'Formato não aceito. Use JPG, PNG, HEIC ou PDF.';
  }
  const tamanho = a.tamanho ?? tamanhoReal(a.uri);
  if (tamanho !== null && tamanho > LIMITE_BYTES) return 'Arquivo maior que 20 MB.';
  return null;
}

// RNF11: reduz a foto para JPG com 80% de qualidade
async function comprimirFoto(uri: string) {
  const imagem = await ImageManipulator.manipulate(uri).renderAsync();
  const resultado = await imagem.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });
  return resultado.uri;
}

// RN07: comprovantes/{usuario_id}/{imovel_id}/{inquilino_id}/{nome-unico}
// Devolve o caminho RELATIVO, que é o que vai para o banco.
export async function copiarParaPasta(
  usuarioId: string,
  imovelId: string,
  inquilinoId: string,
  a: ArquivoEscolhido
) {
  const pasta = new Directory(Paths.document, RAIZ, usuarioId, imovelId, inquilinoId);
  if (!pasta.exists) pasta.create({ intermediates: true });

  let origem = a.uri;
  let extensao = extensaoDoArquivo(a);
  if (a.tipo === 'foto') {
    try {
      origem = await comprimirFoto(a.uri);
      extensao = 'jpg';
    } catch {
      // se a compressão falhar, guarda a foto original
    }
  }

  const nome = `${Date.now()}-${Crypto.randomUUID().slice(0, 8)}.${extensao}`;
  await new File(origem).copy(new File(pasta, nome));
  return `${RAIZ}/${usuarioId}/${imovelId}/${inquilinoId}/${nome}`;
}

export function removerArquivo(caminhoRelativo: string) {
  try {
    const arquivo = new File(Paths.document, caminhoRelativo);
    if (arquivo.exists) arquivo.delete();
  } catch {
    // arquivo já não existe: nada a fazer
  }
}


// Apaga uma pasta inteira de comprovantes (ex.: a de um imóvel ou de um inquilino)
export function removerPasta(...partes: string[]) {
  try {
    const pasta = new Directory(Paths.document, RAIZ, ...partes);
    if (pasta.exists) pasta.delete();
  } catch {
    // pasta já não existe: nada a fazer
  }
}

export function arquivoDoComprovante(caminhoRelativo: string) {
  return new File(Paths.document, caminhoRelativo);
}