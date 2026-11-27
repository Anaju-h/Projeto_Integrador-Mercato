import { Boxes, ChartColumn, ChartPie, Scale, Trophy } from 'lucide-react';
import { situacaoEstoque } from '../../utils/estoque.js';
import {
  FORMAS_PAGAMENTO, formatarDataIso, formatarMoeda, formatarNumero,
} from '../../utils/formatadores.js';

const pct = (v) => `${(Number(v) || 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
const soma = (linhas, campo) => linhas.reduce((s, l) => s + Number(l[campo] || 0), 0);
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const rotuloMes = (m) => { const [a, n] = String(m).split('-'); return `${MESES[Number(n) - 1]}/${a}`; };

/** Rótulo do período agrupado: dia "23/11/2026", semana "Semana de 17/11", mês "nov/2026". */
export function rotuloPeriodo(periodo, agrupamento) {
  if (agrupamento === 'MES') return rotuloMes(periodo);
  if (agrupamento === 'SEMANA') return `Semana de ${formatarDataIso(periodo).slice(0, 5)}`;
  return formatarDataIso(periodo);
}

const SITUACAO_TEXTO = { NORMAL: 'Normal', BAIXO: 'Abaixo do mínimo', ESGOTADO: 'Esgotado' };

/**
 * Cada relatório: de onde vêm os dados, colunas da tabela (também usadas no CSV),
 * resumo do topo e linha de totais. `formato` decide como o valor aparece na tela.
 */
export const RELATORIOS = [
  {
    id: 'vendas',
    titulo: 'Vendas por período',
    descricao: 'Faturamento, quantidade de vendas e ticket médio',
    icone: ChartColumn,
    agrupar: true,
    rota: ({ inicio, fim }, agrupamento) => `/relatorios/vendas?inicio=${inicio}&fim=${fim}&agrupamento=${agrupamento}`,
    linhas: (d) => d?.linhas || [],
    colunas: [
      { rotulo: 'Período', valor: (l, ag) => rotuloPeriodo(l.periodo, ag) },
      { rotulo: 'Vendas', valor: (l) => l.vendas, formato: 'numero', direita: true },
      { rotulo: 'Faturamento', valor: (l) => l.faturamento, formato: 'moeda', direita: true },
      { rotulo: 'Ticket médio', valor: (l) => (l.vendas ? l.faturamento / l.vendas : 0), formato: 'moeda', direita: true },
      { rotulo: 'Descontos', valor: (l) => l.descontos, formato: 'moeda', direita: true },
      { rotulo: 'Canceladas', valor: (l) => l.canceladas, formato: 'numero', direita: true },
    ],
    total: (ls) => {
      const vendas = soma(ls, 'vendas'); const fat = soma(ls, 'faturamento');
      return ['Total', vendas, fat, vendas ? fat / vendas : 0, soma(ls, 'descontos'), soma(ls, 'canceladas')];
    },
    resumo: (d, ls) => {
      const vendas = soma(ls, 'vendas'); const fat = soma(ls, 'faturamento');
      const forma = [...(d?.porFormaPagamento || [])].sort((a, b) => b.valor - a.valor)[0];
      return [
        { rotulo: 'Faturamento', valor: formatarMoeda(fat) },
        { rotulo: 'Vendas', valor: formatarNumero(vendas) },
        { rotulo: 'Ticket médio', valor: formatarMoeda(vendas ? fat / vendas : 0) },
        { rotulo: 'Forma mais usada', valor: forma ? FORMAS_PAGAMENTO[forma.formaPagamento] || forma.formaPagamento : '—', detalhe: forma ? `${pct((forma.valor / (fat || 1)) * 100)} do valor` : '' },
      ];
    },
    // No eixo vai a data curta (dd/mm); o cartão e o leitor de tela mostram a completa
    grafico: (ls, ag) => ls.map((l) => ({
      rotulo: ag === 'DIA' ? formatarDataIso(l.periodo).slice(0, 5) : rotuloPeriodo(l.periodo, ag).replace('Semana de ', ''),
      rotuloCompleto: rotuloPeriodo(l.periodo, ag),
      valor: Number(l.faturamento), valorTexto: formatarMoeda(l.faturamento), linha: l,
    })),
  },
  {
    id: 'abc',
    titulo: 'Curva ABC',
    descricao: 'Quais produtos trazem a maior parte do faturamento',
    icone: Trophy,
    rota: ({ inicio, fim }) => `/relatorios/curva-abc?inicio=${inicio}&fim=${fim}`,
    linhas: (d) => d || [],
    colunas: [
      { rotulo: 'Classe', valor: (l) => l.classe, formato: 'classe' },
      { rotulo: 'Código', valor: (l) => l.codigo },
      { rotulo: 'Produto', valor: (l) => l.descricao, forte: true },
      { rotulo: 'Categoria', valor: (l) => l.categoria },
      { rotulo: 'Qtd. vendida', valor: (l) => l.quantidade, formato: 'numero', direita: true },
      { rotulo: 'Faturamento', valor: (l) => l.valor, formato: 'moeda', direita: true },
      { rotulo: '% do total', valor: (l) => l.percentual, formato: 'pct', direita: true },
      { rotulo: '% acumulado', valor: (l) => l.acumulado, formato: 'pct', direita: true },
    ],
    total: (ls) => ['', '', `${ls.length} produto(s)`, '', soma(ls, 'quantidade'), soma(ls, 'valor'), 100, ''],
    resumo: (_, ls) => ['A', 'B', 'C'].map((c) => {
      const da = ls.filter((l) => l.classe === c);
      return { rotulo: `Classe ${c}`, valor: `${da.length} produto(s)`, detalhe: `${pct(soma(da, 'percentual'))} do faturamento`, classe: c };
    }),
  },
  {
    id: 'despesas',
    titulo: 'Despesas por categoria',
    descricao: 'Onde o dinheiro foi gasto no período',
    icone: ChartPie,
    rota: ({ inicio, fim }) => `/relatorios/despesas?inicio=${inicio}&fim=${fim}`,
    linhas: (d) => [...(d || [])].sort((a, b) => b.total - a.total),
    colunas: [
      { rotulo: 'Categoria', valor: (l) => l.categoria, forte: true },
      { rotulo: 'Lançamentos', valor: (l) => l.lancamentos, formato: 'numero', direita: true },
      { rotulo: 'Total', valor: (l) => l.total, formato: 'moeda', direita: true },
      { rotulo: '% do período', valor: (l) => l.percentual, formato: 'barra', direita: true },
    ],
    total: (ls) => ['Total', soma(ls, 'lancamentos'), soma(ls, 'total'), 100],
    resumo: (_, ls) => [
      { rotulo: 'Total gasto', valor: formatarMoeda(soma(ls, 'total')) },
      { rotulo: 'Lançamentos', valor: formatarNumero(soma(ls, 'lancamentos')) },
      { rotulo: 'Maior categoria', valor: ls[0]?.categoria || '—', detalhe: ls[0] ? `${pct(ls[0].percentual)} do total` : '' },
    ],
  },
  {
    id: 'resultado',
    titulo: 'Resultado do mês',
    descricao: 'Faturamento menos custo estimado das mercadorias e despesas',
    icone: Scale,
    rota: ({ inicio, fim }) => `/relatorios/resultado?inicio=${inicio}&fim=${fim}`,
    linhas: (d) => d || [],
    colunas: [
      { rotulo: 'Mês', valor: (l) => rotuloMes(l.mes), forte: true },
      { rotulo: 'Faturamento', valor: (l) => l.faturamento, formato: 'moeda', direita: true },
      { rotulo: 'Custo estimado das mercadorias', valor: (l) => l.custoMercadoria, formato: 'moeda', direita: true },
      { rotulo: 'Despesas', valor: (l) => l.despesas, formato: 'moeda', direita: true },
      { rotulo: 'Resultado', valor: (l) => l.faturamento - l.custoMercadoria - l.despesas, formato: 'resultado', direita: true },
      { rotulo: 'Margem', valor: (l) => (l.faturamento ? ((l.faturamento - l.custoMercadoria - l.despesas) / l.faturamento) * 100 : 0), formato: 'pct', direita: true },
    ],
    total: (ls) => {
      const f = soma(ls, 'faturamento'); const r = f - soma(ls, 'custoMercadoria') - soma(ls, 'despesas');
      return ['Total', f, soma(ls, 'custoMercadoria'), soma(ls, 'despesas'), r, f ? (r / f) * 100 : 0];
    },
    resumo: (_, ls) => {
      const f = soma(ls, 'faturamento'); const r = f - soma(ls, 'custoMercadoria') - soma(ls, 'despesas');
      return [
        { rotulo: 'Faturamento', valor: formatarMoeda(f) },
        { rotulo: 'Custos + despesas', valor: formatarMoeda(soma(ls, 'custoMercadoria') + soma(ls, 'despesas')) },
        { rotulo: 'Resultado', valor: formatarMoeda(r), tom: r >= 0 ? 'positivo' : 'negativo', detalhe: f ? `Margem de ${pct((r / f) * 100)}` : '' },
      ];
    },
  },
  {
    id: 'estoque',
    titulo: 'Posição do estoque',
    descricao: 'Quantidade, situação e valor parado em cada produto',
    icone: Boxes,
    semPeriodo: true,
    rota: () => '/produtos',
    linhas: (d) => (d || []).filter((p) => p.tipo === 'FISICO').sort((a, b) => a.descricao.localeCompare(b.descricao)),
    colunas: [
      { rotulo: 'Código', valor: (l) => l.codigo, soCsv: true },
      { rotulo: 'Produto', valor: (l) => l.descricao, forte: true },
      { rotulo: 'Categoria', valor: (l) => l.categoria },
      { rotulo: 'Estoque', valor: (l) => l.estoqueAtual, formato: 'numero', direita: true },
      { rotulo: 'Mínimo', valor: (l) => l.estoqueMinimo, formato: 'numero', direita: true },
      { rotulo: 'Situação', valor: (l) => SITUACAO_TEXTO[situacaoEstoque(l)], formato: 'situacao' },
      { rotulo: 'Custo unit.', valor: (l) => l.precoCusto, formato: 'moeda', direita: true },
      { rotulo: 'Valor em estoque', valor: (l) => l.estoqueAtual * Number(l.precoCusto || 0), formato: 'moeda', direita: true },
    ],
    total: (ls) => ['', `${ls.length} produto(s)`, '', soma(ls, 'estoqueAtual'), '', '', '', ls.reduce((s, l) => s + l.estoqueAtual * Number(l.precoCusto || 0), 0)],
    resumo: (_, ls) => [
      { rotulo: 'Produtos com estoque', valor: formatarNumero(ls.length) },
      { rotulo: 'Unidades', valor: formatarNumero(soma(ls, 'estoqueAtual')) },
      { rotulo: 'Abaixo do mínimo', valor: formatarNumero(ls.filter((l) => situacaoEstoque(l) !== 'NORMAL').length) },
      { rotulo: 'Valor em estoque', valor: formatarMoeda(ls.reduce((s, l) => s + l.estoqueAtual * Number(l.precoCusto || 0), 0)) },
    ],
  },
];
