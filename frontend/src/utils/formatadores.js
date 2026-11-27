const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const moedaInteira = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const data = new Intl.DateTimeFormat('pt-BR');

export const formatarMoeda = (v) => moeda.format(Number(v ?? 0));
export const formatarMoedaInteira = (v) => moedaInteira.format(Number(v ?? 0));
export const formatarNumero = (v) => numero.format(Number(v ?? 0));
export const formatarData = (v) => (v ? data.format(new Date(v)) : '—');

/** Eixo de gráfico compacto: 1500 → "1,5k". */
export const formatarCompacto = (v) => (v >= 1000 ? `${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}k` : String(Math.round(v)));

/** LGPD: mostra só o final do telefone para quem não precisa do dado completo. */
export const mascararTelefone = (t) => (t ? `(**) *****-${String(t).slice(-4)}` : '—');

const hora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
const diaMes = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' });

/** "Hoje · 10:42", "Ontem · 17:05" ou "19/11 · 09:31". */
export function formatarDataHoraCurta(iso, agora = new Date()) {
  const d = new Date(iso);
  const ontem = new Date(agora);
  ontem.setDate(agora.getDate() - 1);
  const mesmo = (a, b) => a.toDateString() === b.toDateString();
  const dia = mesmo(d, agora) ? 'Hoje' : mesmo(d, ontem) ? 'Ontem' : diaMes.format(d);
  return `${dia} · ${hora.format(d)}`;
}

/** "23/11/2026 às 10:42". */
export const formatarDataHoraCompleta = (iso) => `${data.format(new Date(iso))} às ${hora.format(new Date(iso))}`;

export const FORMAS_PAGAMENTO = {
  PIX: 'Pix',
  DINHEIRO: 'Dinheiro',
  CARTAO_CREDITO: 'Crédito',
  CARTAO_DEBITO: 'Débito',
  FIADO: 'A prazo', // não é mais oferecido no caixa; mantido para exibir vendas antigas
};

export const SITUACOES_VENDA = {
  CONCLUIDA: { rotulo: 'Concluída', tom: 'sucesso' },
  A_RECEBER: { rotulo: 'A receber', tom: 'aviso' },
  CANCELADA: { rotulo: 'Cancelada', tom: 'perigo' },
};

/** Data "AAAA-MM-DD" (sem hora) → "23/11/2026", sem o desvio de fuso do new Date('AAAA-MM-DD'). */
export const formatarDataIso = (s) => (s ? s.slice(0, 10).split('-').reverse().join('/') : '—');

export const somenteDigitos = (v) => String(v ?? '').replace(/\D/g, '');

/** Máscaras de digitação (o valor enviado à API é só dígitos). */
export function mascaraCpf(v) {
  const d = somenteDigitos(v).slice(0, 11);
  return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}
export function mascaraCnpj(v) {
  const d = somenteDigitos(v).slice(0, 14);
  return d.replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d{1,2})$/, '$1-$2');
}
export function mascaraTelefone(v) {
  const d = somenteDigitos(v).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** Dígitos verificadores de CPF e CNPJ. */
export function cpfValido(v) {
  const d = somenteDigitos(v);
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  const dv = (n) => { let s = 0; for (let i = 0; i < n; i += 1) s += Number(d[i]) * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
  return dv(9) === Number(d[9]) && dv(10) === Number(d[10]);
}
export function cnpjValido(v) {
  const d = somenteDigitos(v);
  if (d.length !== 14 || /^(\d)\1+$/.test(d)) return false;
  const dv = (n) => { const pesos = n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]; const s = pesos.reduce((a, p, i) => a + Number(d[i]) * p, 0); const r = s % 11; return r < 2 ? 0 : 11 - r; };
  return dv(12) === Number(d[12]) && dv(13) === Number(d[13]);
}
export const emailValido = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
