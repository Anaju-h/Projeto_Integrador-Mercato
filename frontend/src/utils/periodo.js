/** Converte a opção de período do painel em datas ISO (AAAA-MM-DD). */
/** Data local em AAAA-MM-DD (toISOString usaria UTC e viraria o dia à noite). */
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function intervaloDoPeriodo(periodo, hoje = new Date()) {
  const fim = new Date(hoje);
  const inicio = new Date(hoje);
  if (periodo === '7dias') inicio.setDate(inicio.getDate() - 6);
  if (periodo === 'mes') inicio.setDate(1);
  return { inicio: iso(inicio), fim: iso(fim) };
}

const br = (s) => s.split('-').reverse().slice(0, 2).join('/');

export function textoDoPeriodo({ inicio, fim }) {
  return inicio === fim ? `Hoje, ${br(fim)}` : `${br(inicio)} a ${br(fim)}`;
}

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const DIAS_LONGOS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const data = (s) => new Date(`${s}T12:00:00`);

/** "Seg 17" (eixo do gráfico) ou "Hoje". */
export function rotuloCurto(s, ehHoje) {
  if (ehHoje) return 'Hoje';
  const d = data(s);
  return `${DIAS[d.getDay()]} ${d.getDate()}`;
}

/** "Segunda, 17/11" (cartão de detalhe). */
export const rotuloLongo = (s) => `${DIAS_LONGOS[data(s).getDay()]}, ${br(s)}`;

/** Média móvel simples de `janela` pontos (null onde ainda não há pontos suficientes). */
export function mediaMovel(valores, janela) {
  return valores.map((_, i) => (i < janela - 1 ? null
    : valores.slice(i - janela + 1, i + 1).reduce((s, v) => s + v, 0) / janela));
}

/** Saudação conforme a hora. */
export function saudacao(hora = new Date().getHours()) {
  if (hora < 12) return 'Bom dia';
  if (hora < 18) return 'Boa tarde';
  return 'Boa noite';
}
