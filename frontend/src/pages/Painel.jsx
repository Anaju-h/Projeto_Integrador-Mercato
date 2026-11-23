import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, ArrowUp, BarChart3, ShoppingCart, Sparkles, Wallet } from 'lucide-react';
import Badge from '../components/ui/Badge.jsx';
import CabecalhoPagina from '../components/ui/CabecalhoPagina.jsx';
import Carregando from '../components/ui/Carregando.jsx';
import Chips from '../components/ui/Chips.jsx';
import GraficoBarras from '../components/ui/GraficoBarras.jsx';
import Kpi from '../components/ui/Kpi.jsx';
import MensagemErro from '../components/ui/MensagemErro.jsx';
import { useApi } from '../hooks.js';
import { formatarMoeda } from '../utils/formatadores.js';
import { intervaloDoPeriodo, mediaMovel, rotulosUltimosDias, textoDoPeriodo } from '../utils/periodo.js';

const PERIODOS = [
  { valor: 'hoje', rotulo: 'Hoje' },
  { valor: '7dias', rotulo: '7 dias' },
  { valor: 'mes', rotulo: 'Mês' },
];

const NOME_ALERTA = {
  REPOSICAO: 'Reposição',
  RISCO_RUPTURA: 'Risco de ruptura',
  DESPESA_FORA_PADRAO: 'Despesa fora do padrão',
  CURVA_ABC: 'Curva ABC',
};

export default function Painel() {
  const [periodo, setPeriodo] = useState('mes');
  const intervalo = useMemo(() => intervaloDoPeriodo(periodo), [periodo]);
  const painel = useApi(`/painel?inicio=${intervalo.inicio}&fim=${intervalo.fim}`);
  const alertas = useApi('/alertas');
  const d = painel.dados;

  return (
    <>
      <CabecalhoPagina titulo="Painel gerencial" subtitulo={`Período: ${textoDoPeriodo(intervalo)}`}>
        <Chips opcoes={PERIODOS} valor={periodo} onChange={setPeriodo} />
      </CabecalhoPagina>

      <MensagemErro>{painel.erro}</MensagemErro>
      {painel.carregando && !d && <Carregando />}

      {d && (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Indicadores">
            <Kpi variante="escuro" icone={BarChart3} rotulo="Faturamento no período" valor={formatarMoeda(d.faturamento)}
              detalhe={<span className="inline-flex items-center gap-1"><ArrowUp size={13} />{d.faturamentoVariacao}% vs. mesmo período anterior</span>} />
            <Kpi icone={Wallet} rotulo="Despesas registradas" valor={formatarMoeda(d.despesas)} detalhe={`${d.lancamentosDespesa} lançamentos`} />
            <Kpi icone={ShoppingCart} rotulo="Vendas no período" valor={d.vendas} detalhe={`ticket médio ${formatarMoeda(d.ticketMedio)}`} />
            <Kpi variante="perigo" icone={AlertTriangle} rotulo="Abaixo do estoque mínimo"
              valor={`${d.abaixoDoMinimo.length} ${d.abaixoDoMinimo.length === 1 ? 'item' : 'itens'}`}
              detalhe={d.abaixoDoMinimo.map((p) => p.descricao.split(' ').slice(0, 2).join(' ')).join(', ') || 'Tudo em ordem'} />
          </section>

          <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.3fr_1fr]">
            <div className="card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-titulo text-base font-semibold">Faturamento dos últimos 7 dias</h2>
                <div className="flex gap-4 text-xs text-apoio">
                  <span className="flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-petroleo" />Vendas (R$)</span>
                  <span className="flex items-center gap-1.5"><i className="inline-block w-3.5 border-t-[2.5px] border-dashed border-marinho" />Média móvel 3 dias</span>
                </div>
              </div>
              <div className="mt-4">
                <GraficoBarras valores={d.faturamentoDiario} rotulos={rotulosUltimosDias(d.faturamentoDiario.length)}
                  linha={mediaMovel(d.faturamentoDiario, 3)} rotuloAcessivel="Faturamento dos últimos 7 dias com média móvel" />
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-card border border-amber-200 bg-mel-fundo p-5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-titulo text-base font-semibold"><Sparkles size={18} className="text-mel-forte" />Alertas inteligentes</h2>
                <Link to="/alertas" className="text-sm font-semibold text-petroleo">Ver todos ({alertas.dados?.length ?? 0})</Link>
              </div>
              {(alertas.dados || []).slice(0, 3).map((a) => (
                <Link key={a.id} to="/alertas" className="flex items-center gap-3 rounded border border-amber-100 bg-white px-3 py-2.5 hover:border-amber-300">
                  <div className="min-w-0 flex-1">
                    <Badge tom="ia">{NOME_ALERTA[a.tipo].toUpperCase()}</Badge>
                    <p className="mt-1 font-semibold">{a.titulo}</p>
                    <p className="truncate text-xs text-apoio">{a.dadosEntrada}</p>
                  </div>
                  <ArrowRight size={16} className="flex-none text-apoio" />
                </Link>
              ))}
            </div>
          </section>

          <section className="card overflow-hidden p-0">
            <div className="flex items-center justify-between px-5 py-4">
              <h2 className="font-titulo text-base font-semibold">Produtos mais vendidos no período</h2>
              <Link to="/relatorios" className="text-sm font-semibold text-petroleo">Relatório completo</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-apoio">
                  <tr>
                    <th className="px-5 py-2.5 font-semibold">#</th>
                    <th className="px-5 py-2.5 font-semibold">Produto</th>
                    <th className="px-5 py-2.5 text-right font-semibold">Quantidade</th>
                    <th className="px-5 py-2.5 text-right font-semibold">Valor vendido</th>
                    <th className="px-5 py-2.5 font-semibold">Classe ABC</th>
                  </tr>
                </thead>
                <tbody>
                  {d.maisVendidos.map((p, i) => (
                    <tr key={p.produtoId} className="border-t border-slate-100">
                      <td className="px-5 py-3 text-apoio">{i + 1}</td>
                      <td className="px-5 py-3 font-semibold">{p.descricao}</td>
                      <td className="px-5 py-3 text-right tabular-nums">{p.quantidade.toLocaleString('pt-BR')}</td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums">{formatarMoeda(p.valor)}</td>
                      <td className="px-5 py-3"><Badge tom={p.classe === 'A' ? 'info' : 'sucesso'}>Classe {p.classe}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </>
  );
}
