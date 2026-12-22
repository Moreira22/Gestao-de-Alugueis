import { Directory, File, Paths } from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { strFromU8, strToU8, unzipSync, zipSync, type Zippable } from 'fflate';
import { backupRepository } from '@/src/repositories/backupRepository';
import { arquivoDoComprovante } from '@/src/services/arquivosService';
import { backupSchema, type Backup } from '@/src/validators/backup';

const LIMITE_BACKUP = 300 * 1024 * 1024; // 300 MB

export type ResultadoExportar =
  | { ok: true; semArquivo: number }
  | { ok: false; erro: string };

export type BackupLido = {
  backup: Backup;
  entradas: Record<string, Uint8Array>;
  semArquivo: number;
};

export type ResultadoLer = { ok: true; lido: BackupLido } | { ok: false; erro: string };

export type ResultadoAplicar =
  | { ok: true; semArquivo: number }
  | { ok: false; erro: string };

const dois = (n: number) => String(n).padStart(2, '0');

// RF26 / RN12
export async function exportarBackup(usuarioId: string): Promise<ResultadoExportar> {
  const dados = await backupRepository.coletar(usuarioId);

  // caminho curto = imovelId/inquilinoId/arquivo (independe do usuário)
  const itens = dados.comprovantes.map((c) => {
    const curto = c.caminhoArquivo.split('/').slice(-3).join('/');
    const arquivo = arquivoDoComprovante(c.caminhoArquivo);
    return { c, curto, arquivo, existe: arquivo.exists };
  });

  const total = itens.reduce((soma, i) => soma + (i.existe ? (i.arquivo.size ?? 0) : 0), 0);
  if (total > LIMITE_BACKUP) {
    return {
      ok: false,
      erro: 'Os comprovantes passam de 300 MB, o que é demais para um único backup.',
    };
  }

  const entradas: Zippable = {};
  for (const i of itens) {
    // fotos e PDFs já são comprimidos: guarda sem recomprimir (level 0)
    if (i.existe) entradas[`arquivos/${i.curto}`] = [await i.arquivo.bytes(), { level: 0 }];
  }

  const json: Backup = {
    app: 'alugueis',
    versao: 1,
    criadoEm: new Date().toISOString(),
    imoveis: dados.imoveis.map(({ id, tipo, numero, nome, atualizadoEm }) => ({
      id,
      tipo,
      numero,
      nome,
      atualizadoEm,
    })),
    inquilinos: dados.inquilinos.map(({ id, imovelId, nome, responsavel, atualizadoEm }) => ({
      id,
      imovelId,
      nome,
      responsavel,
      atualizadoEm,
    })),
    comprovantes: itens.map(({ c, curto }) => ({
      id: c.id,
      inquilinoId: c.inquilinoId,
      dataReferencia: c.dataReferencia,
      status: c.status,
      tipo: c.tipo,
      caminhoArquivo: curto,
      atualizadoEm: c.atualizadoEm,
    })),
  };
  entradas['dados.json'] = [strToU8(JSON.stringify(json)), { level: 6 }];

  const zip = zipSync(entradas);

  const hoje = new Date();
  const nome = `alugueis-backup-${hoje.getFullYear()}${dois(hoje.getMonth() + 1)}${dois(hoje.getDate())}.zip`;
  const destino = new File(Paths.cache, nome);
  if (destino.exists) destino.delete();
  destino.create();
  destino.write(zip);

  if (!(await Sharing.isAvailableAsync())) {
    return { ok: false, erro: 'Este aparelho não permite compartilhar arquivos.' };
  }
  await Sharing.shareAsync(destino.uri, {
    mimeType: 'application/zip',
    UTI: 'public.zip-archive',
    dialogTitle: 'Salvar backup',
  });

  return { ok: true, semArquivo: itens.filter((i) => !i.existe).length };
}

// Abre o seletor de arquivos e devolve o endereço do .zip escolhido
export async function escolherArquivoDeBackup(): Promise<
  { ok: true; uri: string } | { ok: false; erro: string } | null
> {
  const r = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
  if (r.canceled) return null;
  const a = r.assets[0];
  if (!a.name.toLowerCase().endsWith('.zip')) {
    return { ok: false, erro: 'Escolha um arquivo de backup (.zip).' };
  }
  return { ok: true, uri: a.uri };
}

function consistente(b: Backup) {
  const imoveisIds = new Set(b.imoveis.map((i) => i.id));
  const inquilinosIds = new Set(b.inquilinos.map((i) => i.id));
  return (
    b.inquilinos.every((i) => imoveisIds.has(i.imovelId)) &&
    b.comprovantes.every((c) => inquilinosIds.has(c.inquilinoId))
  );
}

// Lê e valida o backup SEM alterar nada no app
export async function lerBackup(uri: string): Promise<ResultadoLer> {
  const invalido = 'Arquivo de backup inválido. Seus dados não foram alterados.';
  try {
    const bytes = await new File(uri).bytes();
    const entradas = unzipSync(bytes);
    const bruto = entradas['dados.json'];
    if (!bruto) return { ok: false, erro: invalido };

    const r = backupSchema.safeParse(JSON.parse(strFromU8(bruto)));
    if (!r.success || !consistente(r.data)) return { ok: false, erro: invalido };

    const semArquivo = r.data.comprovantes.filter(
      (c) => !entradas[`arquivos/${c.caminhoArquivo}`]
    ).length;
    return { ok: true, lido: { backup: r.data, entradas, semArquivo } };
  } catch {
    return { ok: false, erro: invalido };
  }
}

// RF27: aplica o backup (o app já pediu a confirmação antes de chamar isto)
export async function aplicarBackup(
  usuarioId: string,
  lido: BackupLido
): Promise<ResultadoAplicar> {
  // 1) dados: se falhar, nada muda
  try {
    await backupRepository.substituir(usuarioId, lido.backup);
  } catch {
    return { ok: false, erro: 'Não foi possível restaurar. Seus dados não foram alterados.' };
  }

  // 2) arquivos: apaga a pasta atual do usuário e grava os do backup
  try {
    const base = new Directory(Paths.document, 'comprovantes', usuarioId);
    if (base.exists) base.delete();
    base.create({ intermediates: true });

    for (const c of lido.backup.comprovantes) {
      const dados = lido.entradas[`arquivos/${c.caminhoArquivo}`];
      if (!dados) continue;
      const [imovelId, inquilinoId, nome] = c.caminhoArquivo.split('/');
      const pasta = new Directory(base, imovelId, inquilinoId);
      if (!pasta.exists) pasta.create({ intermediates: true });
      const arquivo = new File(pasta, nome);
      arquivo.create();
      arquivo.write(dados);
    }
  } catch {
    return {
      ok: false,
      erro: 'Os dados foram restaurados, mas alguns arquivos não puderam ser gravados. Tente importar de novo.',
    };
  }
  return { ok: true, semArquivo: lido.semArquivo };
}