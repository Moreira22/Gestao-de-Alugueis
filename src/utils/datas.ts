const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
const dois = (n: number) => String(n).padStart(2, '0');

// Mês de referência é guardado como 'AAAA-MM-01'
export function mesAtual() {
  const d = new Date();
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-01`;
}

export function rotuloMes(ref: string) {
  const [ano, mes] = ref.split('-');
  return `${MESES[Number(mes) - 1]} ${ano}`;
}

export function mudarMes(ref: string, delta: number) {
  const [ano, mes] = ref.split('-').map(Number);
  const d = new Date(ano, mes - 1 + delta, 1);
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-01`;
}

export function dataCurta(iso: string) {
  const d = new Date(iso);
  return `${dois(d.getDate())}/${dois(d.getMonth() + 1)}/${d.getFullYear()}`;
}