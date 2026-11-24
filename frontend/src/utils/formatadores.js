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
