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
  FIADO: 'Fiado',
};

export const SITUACOES_VENDA = {
  CONCLUIDA: { rotulo: 'Concluída', tom: 'sucesso' },
  A_RECEBER: { rotulo: 'A receber', tom: 'aviso' },
  CANCELADA: { rotulo: 'Cancelada', tom: 'perigo' },
};
