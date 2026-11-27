import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, BarChart3, CalendarDays, ChevronRight, ShoppingCart, Sparkles, Wallet } from 'lucide-react';
import Badge from '../components/ui/Badge.jsx';
import CabecalhoPagina from '../components/ui/CabecalhoPagina.jsx';
import Carregando from '../components/ui/Carregando.jsx';
import Campo from '../components/ui/Campo.jsx';
import Chips from '../components/ui/Chips.jsx';
import GraficoBarras from '../components/ui/GraficoBarras.jsx';
import Kpi from '../components/ui/Kpi.jsx';
import EstadoVazio from '../components/ui/EstadoVazio.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useAlertas } from '../contexts/AlertasContext.jsx';
import { useApi } from '../hooks.js';
import { tipoAlerta } from '../utils/alertas.js';
import { formatarCompacto, formatarMoeda, formatarMoedaInteira, formatarNumero } from '../utils/formatadores.js';
import { intervaloDoPeriodo, iso, mediaMovel, rotuloCurto, rotuloLongo, saudacao, textoDoPeriodo } from '../utils/periodo.js';
import CampoData from '../components/ui/CampoData.jsx';

const PERIODOS = [
  { valor: 'hoje', rotulo: 'Hoje' },
  { valor: '7dias', rotulo: '7 dias' },
  { valor: 'mes', rotulo: 'Mês' },
  { valor: 'personalizado', rotulo: 'Personalizado', icone: CalendarDays },
];

const Variacao = ({ valor }) => (valor == null ? null : (
  <span className={`rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${valor >= 0 ? 'bg-sucesso-suave text-sucesso' : 'bg-erro-suave text-erro'}`}>
    {valor >= 0 ? '↑' : '↓'} {Math.abs(valor)}%
  </span>
));

function CardFaturamento({ serie }) {
  const navegar = useNavigate();
  const [metrica, setMetrica] = useState('reais');
  const [janela, setJanela] = useState(7);
  const dias = serie.slice(-janela);
  const chave = metrica === 'reais' ? 'faturamento' : 'vendas';
  const valores = dias.map((d) => d[chave]);
  const media = mediaMovel(serie.map((d) => d[chave]), 3).slice(-janela);
  const hoje = iso(new Date());
  const pontos = dias.map((d) => ({
    rotulo: rotuloCurto(d.data, d.data === hoje),
    valor: d[chave],
    valorTexto: metrica === 'reais' ? formatarMoeda(d.faturamento) : `${d.vendas} vendas`,
  }));

  const detalhe = (i) => {
    const d = dias[i];
    const comparacao = media[i] ? Math.round(((valores[i] - media[i]) / media[i]) * 100) : null;
    return (
      <>
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-vinho-claro">{rotuloLongo(d.data)}</p>
        <p className="numero my-1 text-[19px]">
          {metrica === 'reais' ? formatarMoeda(d.faturamento) : `${d.vendas} vendas`}
        </p>
        <div className="flex justify-between text-white/80">
          <span>{metrica === 'reais' ? `${d.vendas} vendas` : formatarMoeda(d.faturamento)}</span>
          <span>ticket {formatarMoeda(d.vendas ? d.faturamento / d.vendas : 0)}</span>
        </div>
        {comparacao != null && (
          <p className={`mt-2 border-t border-white/10 pt-2 font-semibold ${comparacao >= 0 ? 'text-green-300' : 'text-red-300'}`}>
            {comparacao >= 0 ? '↑' : '↓'} {Math.abs(comparacao)}% {comparacao >= 0 ? 'acima' : 'abaixo'} da média móvel
          </p>
        )}
      </>
    );
  };

  return (
    <section className="card pb-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px]">Faturamento</h2>
          <p className="mt-0.5 text-[12.5px] text-apoio-claro">Últimos {janela} dias · passe o mouse para ver o dia, clique para abrir as vendas</p>
        </div>
        <div className="flex gap-2">
          <Chips rotulo="Métrica" valor={metrica} onChange={setMetrica} opcoes={[{ valor: 'reais', rotulo: 'R$' }, { valor: 'vendas', rotulo: 'Vendas' }]} />
          <Chips rotulo="Janela" valor={janela} onChange={setJanela} opcoes={[{ valor: 7, rotulo: '7d' }, { valor: 30, rotulo: '30d' }]} />
        </div>
      </div>
      <div className="mb-1 mt-3 flex gap-4 text-xs text-apoio">
        <span className="flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-garrafa" />{metrica === 'reais' ? 'Faturamento' : 'Vendas'}</span>
        <span className="flex items-center gap-1.5"><i className="inline-block w-3.5 border-t-2 border-dashed border-vinho" />Média móvel (3 dias)</span>
      </div>
      <GraficoBarras
        pontos={pontos}
        linha={media}
        detalhe={detalhe}
        formatarEixo={metrica === 'reais' ? formatarCompacto : (v) => Math.round(v)}
        onSelecionar={(i) => navegar(`/vendas?data=${dias[i].data}`)}
        rotuloAcessivel={`${metrica === 'reais' ? 'Faturamento' : 'Vendas'} dos últimos ${janela} dias com média móvel`}
      />
    </section>
  );
}

function CardAlertas() {
  const { lista: alertas, erro, dados } = useAlertas();
  return (
    <section className="card-ia flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2.5 text-[15px]">
          <span className="flex h-[30px] w-[30px] items-center justify-center rounded-[10px] bg-mel-suave text-mel-icone"><Sparkles size={16} /></span>
          Alertas
        </h2>
        <Link to="/alertas" className="link">{alertas.length > 3 ? `Ver todos (${alertas.length})` : 'Ver todos'} <ArrowRight size={14} /></Link>
      </div>
      {erro && !dados && <p className="py-6 text-center text-sm text-apoio">Alertas indisponíveis no momento.</p>}
      {dados && alertas.length === 0 && <p className="py-6 text-center text-sm text-apoio">Nenhum alerta no momento.</p>}
      {alertas.slice(0, 3).map((a) => (
        <Link key={a.id} to={`/alertas?alerta=${a.id}`} className="group flex items-center gap-3 rounded-[13px] border border-[#F1EADB] bg-white px-3 py-2.5 transition hover:border-mel-borda hover:shadow-suave">
          <div className="min-w-0 flex-1">
            <Badge tom="ia" pequeno>{tipoAlerta(a.tipo).rotulo.toUpperCase()}</Badge>
            <p className="mt-1 font-semibold">{a.titulo}</p>
            <p className="truncate text-xs text-apoio">{a.dadosEntrada}</p>
          </div>
          <ChevronRight size={16} className="flex-none text-apoio-claro transition group-hover:translate-x-0.5 group-hover:text-tinta" />
        </Link>
      ))}
    </section>
  );
}

export default function Painel() {
  const { usuario } = useAuth();
  const [periodo, setPeriodo] = useState('mes');
  const [personalizado, setPersonalizado] = useState(() => intervaloDoPeriodo('mes'));
  const intervalo = useMemo(() => periodo === 'personalizado' ? personalizado : intervaloDoPeriodo(periodo), [periodo, personalizado]);
  const datasValidas = Boolean(intervalo.inicio && intervalo.fim && intervalo.inicio <= intervalo.fim);
  const painel = useApi(datasValidas ? `/painel?inicio=${intervalo.inicio}&fim=${intervalo.fim}` : null);
  const d = painel.dados;
  const primeiroNome = usuario?.nome?.split(' ')[0];

  return (
    <>
      <CabecalhoPagina eyebrow="Visão geral" titulo={`${saudacao()}, ${primeiroNome}`} subtitulo={datasValidas ? `Resumo de ${textoDoPeriodo(intervalo)}` : 'Selecione um período válido.'}>
        <Chips rotulo="Período" opcoes={PERIODOS} valor={periodo} onChange={setPeriodo} />
      </CabecalhoPagina>
      {periodo === 'personalizado' && (
        <div className="grid max-w-md grid-cols-2 gap-3">
          <Campo id="painel-inicio" rotulo="Data inicial">
            <CampoData id="painel-inicio" valor={personalizado.inicio} max={personalizado.fim || iso(new Date())}
              onChange={(inicio) => setPersonalizado((v) => ({ ...v, inicio }))} />
          </Campo>
          <Campo id="painel-fim" rotulo="Data final">
            <CampoData id="painel-fim" valor={personalizado.fim} min={personalizado.inicio} max={iso(new Date())}
              onChange={(fim) => setPersonalizado((v) => ({ ...v, fim }))} />
          </Campo>
        </div>
      )}

      {painel.erro && !d && <section className="card p-0"><EstadoVazio erro={painel.erro} onTentarNovamente={painel.recarregar} /></section>}
      {painel.carregando && !d && <Carregando />}

      {d && (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Indicadores">
            <Kpi rotulo="Faturamento" valor={d.faturamento} formatar={formatarMoedaInteira} icone={BarChart3}
              selo={<Variacao valor={d.faturamentoVariacao} />} detalhe="vs. período anterior" para="/relatorios" />
            <Kpi rotulo="Despesas" valor={d.despesas} formatar={formatarMoedaInteira} icone={Wallet} tom="cobre"
              selo={<Badge>{d.lancamentosDespesa}</Badge>} detalhe="lançamentos" para="/despesas" />
            <Kpi rotulo="Vendas" valor={d.vendas} formatar={formatarNumero} icone={ShoppingCart}
              selo={<Variacao valor={d.vendasVariacao} />} detalhe={`ticket ${formatarMoeda(d.ticketMedio)}`} para="/vendas" />
            <Kpi rotulo="Abaixo do mínimo" valor={`${d.abaixoDoMinimo.length} ${d.abaixoDoMinimo.length === 1 ? 'item' : 'itens'}`}
              icone={AlertTriangle} tom="perigo" selo={d.abaixoDoMinimo.length > 0 && <Badge tom="perigo">atenção</Badge>}
              detalhe={d.abaixoDoMinimo.map((p) => p.descricao.split(' ').slice(0, 2).join(' ')).join(', ') || 'Tudo em ordem'} para="/produtos?situacao=BAIXO" />
          </section>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.45fr_1fr]">
            <CardFaturamento serie={d.serieDiaria} />
            <CardAlertas />
          </div>

          <section className="card overflow-hidden p-0">
            <div className="flex items-center justify-between px-[18px] py-4">
              <h2 className="text-[15px]">Mais vendidos no período</h2>
              <Link to="/relatorios?relatorio=abc" className="link">Curva ABC completa <ArrowRight size={14} /></Link>
            </div>
            <div className="overflow-x-auto">
              <table className="tabela">
                <thead>
                  <tr><th className="w-10">#</th><th>Produto</th><th className="text-right">Quantidade</th><th className="text-right">Valor vendido</th><th>Participação</th><th>Classe</th></tr>
                </thead>
                <tbody>
                  {d.maisVendidos.length === 0 && (<tr><td colSpan={6} className="py-10 text-center text-apoio">Nenhuma venda no período.</td></tr>)}
                  {d.maisVendidos.map((p, i) => (
                    <tr key={p.produtoId}>
                      <td className="text-apoio-claro">{i + 1}</td>
                      <td className="font-semibold">{p.descricao}</td>
                      <td className="text-right">{formatarNumero(p.quantidade)}</td>
                      <td className="text-right font-semibold">{formatarMoeda(p.valor)}</td>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#EFEBE3]">
                            <div className="h-full rounded-full bg-garrafa" style={{ width: `${Math.min(p.percentual * 3.5, 100)}%` }} />
                          </div>
                          <span className="text-xs text-apoio">{p.percentual.toLocaleString('pt-BR')}%</span>
                        </div>
                      </td>
                      <td><Badge tom={p.classe === 'A' ? 'vinho' : 'info'}>{p.classe}</Badge></td>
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
