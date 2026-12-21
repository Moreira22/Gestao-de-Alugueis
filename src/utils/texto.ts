export type TipoImovel = 'casa' | 'apartamento';

export const tituloImovel = (i: { tipo: TipoImovel; numero: string }) =>
  `${i.tipo === 'casa' ? 'Casa' : 'Apartamento'} ${i.numero}`;

export const plural = (n: number, singular: string, plural: string) =>
  `${n} ${n === 1 ? singular : plural}`;

export function mensagemCascata(inquilinos: number, comprovantes: number) {
  const partes: string[] = [];
  if (inquilinos > 0) partes.push(plural(inquilinos, 'inquilino', 'inquilinos'));
  if (comprovantes > 0) partes.push(plural(comprovantes, 'comprovante', 'comprovantes'));
  return partes.length > 0
    ? `Também serão excluídos: ${partes.join(' e ')}.`
    : 'Não há inquilinos nem comprovantes ligados a ele.';
}