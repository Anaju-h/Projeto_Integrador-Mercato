const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const data = new Intl.DateTimeFormat('pt-BR');

export const formatarMoeda = (v) => moeda.format(Number(v ?? 0));
export const formatarData = (v) => (v ? data.format(new Date(v)) : '—');

/** LGPD: mostra só o final do telefone para quem não precisa do dado completo. */
export const mascararTelefone = (t) => (t ? `(**) *****-${String(t).slice(-4)}` : '—');
