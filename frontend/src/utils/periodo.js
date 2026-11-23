/** Converte a opção de período do painel em datas ISO (AAAA-MM-DD). */
const iso = (d) => d.toISOString().slice(0, 10);

export function intervaloDoPeriodo(periodo, hoje = new Date()) {
  const fim = new Date(hoje);
  const inicio = new Date(hoje);
  if (periodo === '7dias') inicio.setDate(inicio.getDate() - 6);
  if (periodo === 'mes') inicio.setDate(1);
  return { inicio: iso(inicio), fim: iso(fim) };
}

export function textoDoPeriodo({ inicio, fim }) {
  const br = (s) => s.split('-').reverse().join('/');
  return inicio === fim ? `Hoje, ${br(fim)}` : `${br(inicio)} a ${br(fim)}`;
}

/** Rótulos dos últimos N dias terminando em "Hoje" (ex.: Qui, Sex, …, Hoje). */
export function rotulosUltimosDias(n, hoje = new Date()) {
  const dias = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  return Array.from({ length: n }, (_, i) => {
    if (i === n - 1) return 'Hoje';
    const d = new Date(hoje);
    d.setDate(d.getDate() - (n - 1 - i));
    return dias[d.getDay()];
  });
}

/** Média móvel simples de `janela` pontos (null onde ainda não há pontos suficientes). */
export function mediaMovel(valores, janela) {
  return valores.map((_, i) => (i < janela - 1 ? null
    : valores.slice(i - janela + 1, i + 1).reduce((s, v) => s + v, 0) / janela));
}
