import { useMemo, useState } from 'react';
import {
  ChevronLeft, ChevronRight, Layers, Pencil, Plus, ReceiptText, Search, Sparkles, Tags, Trash2, TrendingUp, Wallet,
} from 'lucide-react';
import GerenciarCategorias from '../components/cadastro/GerenciarCategorias.jsx';
import Badge from '../components/ui/Badge.jsx';
import CabecalhoPagina from '../components/ui/CabecalhoPagina.jsx';
import CampoBusca from '../components/ui/CampoBusca.jsx';
import Confirmacao from '../components/ui/Confirmacao.jsx';
import EstadoVazio from '../components/ui/EstadoVazio.jsx';
import Kpi from '../components/ui/Kpi.jsx';
import MenuAcoes from '../components/ui/MenuAcoes.jsx';
import { useAviso } from '../contexts/AvisoContext.jsx';
import { useApi } from '../hooks.js';
import { api } from '../services/api.js';
import {
  formatarDataIso, formatarMoeda, formatarMoedaInteira, formatarNumero,
} from '../utils/formatadores.js';
import { contem, semAcento } from '../utils/texto.js';
import FormularioDespesa from './despesas/FormularioDespesa.jsx';

const mesAtual = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const somarMes = (mes, n) => { const [a, m] = mes.split('-').map(Number); const d = new Date(a, m - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const nomeMes = (mes) => { const [a, m] = mes.split('-').map(Number); const t = new Date(a, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); return t[0].toUpperCase() + t.slice(1); };

function SeletorMes({ mes, onChange }) {
  const atual = mesAtual();
  return (
    <div className="inline-flex items-center gap-1 rounded-[12px] border border-borda bg-white p-1 shadow-suave">
      <button type="button" onClick={() => onChange(somarMes(mes, -1))} aria-label="Mês anterior" className="rounded-[9px] p-1.5 text-apoio hover:bg-fundo hover:text-tinta"><ChevronLeft size={17} /></button>
      <span className="min-w-[150px] text-center text-[13.5px] font-semibold" aria-live="polite">{nomeMes(mes)}</span>
      <button type="button" onClick={() => onChange(somarMes(mes, 1))} aria-label="Próximo mês" disabled={mes >= atual} className="rounded-[9px] p-1.5 text-apoio hover:bg-fundo hover:text-tinta disabled:opacity-30 disabled:hover:bg-transparent"><ChevronRight size={17} /></button>
    </div>
  );
}

/** Barras por categoria no mês, com a média histórica marcada. Clicar filtra a tabela. */
function PorCategoria({ categorias, selecionada, onSelecionar }) {
  const maior = Math.max(...categorias.map((c) => Math.max(Number(c.valor), Number(c.media || 0))), 1);
  return (
    <section className="card flex flex-col gap-4">
      <div>
        <h2 className="text-lg">Por categoria</h2>
        <p className="mt-0.5 text-xs text-apoio">O traço marca a média dos últimos meses.</p>
      </div>
      {categorias.length === 0 && <p className="py-6 text-center text-sm text-apoio">Sem despesas no mês.</p>}
      <ul className="flex flex-col gap-1">
        {categorias.map((c) => {
          const ativo = String(selecionada) === String(c.categoriaId);
          return (
            <li key={c.categoriaId}>
              <button type="button" onClick={() => onSelecionar(ativo ? '' : String(c.categoriaId))} aria-pressed={ativo}
                className={`w-full rounded-[12px] px-3 py-2.5 text-left transition ${ativo ? 'bg-garrafa-suave' : 'hover:bg-fundo'}`}>
                <div className="flex items-center justify-between gap-2 text-[13px]">
                  <span className="flex min-w-0 items-center gap-2 font-semibold">
                    <span className="truncate">{c.categoria}</span>
                    {c.foraDoPadrao && <Badge tom="ia" pequeno>ACIMA</Badge>}
                  </span>
                  <span className="numero">{formatarMoedaInteira(c.valor)}</span>
                </div>
                <div className="relative mt-2 h-1.5 rounded-full bg-[#ECE8DF]">
                  <div className={`h-full rounded-full ${c.foraDoPadrao ? 'bg-mel' : 'bg-garrafa'}`} style={{ width: `${(Number(c.valor) / maior) * 100}%` }} />
                  {Number(c.media) > 0 && <span className="absolute -top-1 h-3.5 w-0.5 rounded bg-tinta/50" style={{ left: `${(Number(c.media) / maior) * 100}%` }} title={`Média: ${formatarMoeda(c.media)}`} aria-hidden="true" />}
                </div>
                {c.foraDoPadrao && Number(c.media) > 0 && (
                  <p className="mt-1.5 text-[11.5px] text-mel-texto">{Math.round((Number(c.valor) / Number(c.media) - 1) * 100)}% acima da média de {formatarMoedaInteira(c.media)}</p>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function Despesas() {
  const avisar = useAviso();
  const [mes, setMes] = useState(mesAtual);
  const [categoria, setCategoria] = useState('');
  const [busca, setBusca] = useState('');
  const despesas = useApi(`/despesas?mes=${mes}`);
  const categorias = useApi('/categorias-despesa');
  const fornecedores = useApi('/fornecedores');
  const [formulario, setFormulario] = useState({ aberto: false, despesa: null });
  const [gerirCategorias, setGerirCategorias] = useState(false);
  const [excluir, setExcluir] = useState(null);
  const [excluindo, setExcluindo] = useState(false);

  const d = despesas.dados;
  const itens = useMemo(() => d?.itens || [], [d]);
  const porCategoria = useMemo(() => [...(d?.categorias || [])].sort((a, b) => b.valor - a.valor), [d]);
  const cats = categorias.dados || [];
  const foraDoPadrao = useMemo(() => new Set(porCategoria.filter((c) => c.foraDoPadrao).map((c) => c.categoriaId)), [porCategoria]);

  const total = itens.reduce((s, x) => s + Number(x.valor), 0);
  const variacao = d?.totalMesAnterior > 0 ? Math.round(((total / d.totalMesAnterior) - 1) * 100) : null;
  const maior = porCategoria[0];
  const contagem = useMemo(() => itens.reduce((acc, x) => ({ ...acc, [x.categoriaId]: (acc[x.categoriaId] || 0) + 1 }), {}), [itens]);

  const filtrados = useMemo(() => {
    const termo = semAcento(busca.trim());
    return itens
      .filter((x) => (!categoria || String(x.categoriaId) === categoria) && contem(termo, x.descricao, x.fornecedor, x.categoria))
      .sort((a, b) => (a.data < b.data ? 1 : -1));
  }, [itens, categoria, busca]);

  const mudarMes = (m) => { setMes(m); setCategoria(''); };

  const confirmarExcluir = async () => {
    setExcluindo(true);
    try {
      await api.excluir(`/despesas/${excluir.id}`);
      avisar('Despesa excluída', { detalhe: excluir.descricao });
      setExcluir(null);
      despesas.recarregar();
    } catch (e) {
      avisar(e.message, { tom: 'erro' });
    } finally {
      setExcluindo(false);
    }
  };

  const nova = () => setFormulario({ aberto: true, despesa: null });
  const seloVariacao = variacao == null ? null : (
    <span className={`rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${variacao <= 0 ? 'bg-sucesso-suave text-sucesso' : 'bg-erro-suave text-erro'}`}>
      {variacao >= 0 ? '↑' : '↓'} {Math.abs(variacao)}%
    </span>
  );

  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina eyebrow="Financeiro" titulo="Despesas" subtitulo="Para onde o dinheiro do empório está indo.">
        <SeletorMes mes={mes} onChange={mudarMes} />
        <button type="button" className="btn-contorno" onClick={() => setGerirCategorias(true)}><Tags size={16} />Categorias</button>
        <button type="button" className="btn-acao" onClick={nova}><Plus size={16} />Nova despesa</button>
      </CabecalhoPagina>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Kpi rotulo="Total do mês" valor={d ? total : '—'} formatar={formatarMoedaInteira} icone={Wallet} tom="cobre" selo={seloVariacao} detalhe={variacao != null ? 'vs. mês anterior' : ''} />
        <Kpi rotulo="Lançamentos" valor={d ? itens.length : '—'} formatar={formatarNumero} icone={ReceiptText} detalhe={d && itens.length ? `Média de ${formatarMoeda(total / itens.length)}` : ''} />
        <Kpi rotulo="Maior categoria" valor={d ? (maior?.categoria || '—') : '—'} icone={Layers} detalhe={maior ? `${formatarMoeda(maior.valor)} · ${Math.round((maior.valor / (total || 1)) * 100)}% do mês` : ''} />
        <Kpi rotulo="Fora do padrão" valor={d ? foraDoPadrao.size : '—'} formatar={formatarNumero} icone={TrendingUp} tom={foraDoPadrao.size ? 'aviso' : 'garrafa'}
          detalhe={!d ? '' : foraDoPadrao.size ? 'Categorias acima da média' : 'Tudo dentro da média'} para="/alertas" />
      </div>

      {despesas.erro && !d ? (
        <section className="card p-0"><EstadoVazio erro={despesas.erro} onTentarNovamente={despesas.recarregar} /></section>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="card p-0">
            <div className="flex flex-wrap items-center gap-3 border-b border-borda px-5 py-4">
              <label htmlFor="filtro-cat-despesa" className="sr-only">Categoria</label>
              <select id="filtro-cat-despesa" className="campo h-9 w-auto min-w-[170px] py-0 text-[13px]" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                <option value="">Todas as categorias</option>
                {cats.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
              <CampoBusca id="busca-despesa" valor={busca} onChange={setBusca} placeholder="Buscar despesa ou fornecedor" />
            </div>

            {despesas.carregando && !d && (
              <div className="flex flex-col gap-2 p-5">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-11 animate-pulse rounded-[10px] bg-fundo" />)}</div>
            )}
            {d && itens.length === 0 && (
              <EstadoVazio icone={ReceiptText} titulo={`Nenhuma despesa em ${nomeMes(mes).toLowerCase()}`} descricao="Lance aluguel, contas, compras de mercadoria e outros gastos para acompanhar o resultado do mês.">
                <button type="button" className="btn-acao" onClick={nova}><Plus size={16} />Lançar despesa</button>
              </EstadoVazio>
            )}
            {d && itens.length > 0 && filtrados.length === 0 && (
              <EstadoVazio icone={Search} titulo="Nada encontrado" descricao="Nenhuma despesa com esses filtros.">
                <button type="button" className="btn-contorno" onClick={() => { setCategoria(''); setBusca(''); }}>Limpar filtros</button>
              </EstadoVazio>
            )}

            {filtrados.length > 0 && (
              <div className="overflow-x-auto">
                <table className="tabela">
                  <thead>
                    <tr>
                      <th>Data</th>
                      <th>Descrição</th>
                      <th>Categoria</th>
                      <th className="text-right">Valor</th>
                      <th className="w-12"><span className="sr-only">Ações</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtrados.map((x) => (
                      <tr key={x.id}>
                        <td className="whitespace-nowrap text-apoio">{formatarDataIso(x.data)}</td>
                        <td>
                          <p className="font-semibold">{x.descricao}</p>
                          {x.fornecedor && <p className="text-xs text-apoio-claro">{x.fornecedor}</p>}
                        </td>
                        <td>
                          <span className="flex items-center gap-2 whitespace-nowrap text-apoio">
                            {x.categoria || cats.find((c) => c.id === x.categoriaId)?.nome || '—'}
                            {foraDoPadrao.has(x.categoriaId) && <Sparkles size={13} className="text-mel-icone" aria-label="Categoria acima da média" />}
                          </span>
                        </td>
                        <td className="numero text-right">{formatarMoeda(x.valor)}</td>
                        <td className="text-right">
                          <MenuAcoes rotulo={`Ações de ${x.descricao}`} acoes={[
                            { rotulo: 'Editar', icone: Pencil, onClick: () => setFormulario({ aberto: true, despesa: x }) },
                            { rotulo: 'Excluir', icone: Trash2, perigo: true, onClick: () => setExcluir(x) },
                          ]} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="flex justify-between border-t border-borda px-5 py-3 text-xs text-apoio">
                  <span>{filtrados.length} lançamento(s)</span>
                  <span>Soma: <b className="numero text-tinta">{formatarMoeda(filtrados.reduce((s, x) => s + Number(x.valor), 0))}</b></span>
                </p>
              </div>
            )}
          </section>

          {d && <PorCategoria categorias={porCategoria} selecionada={categoria} onSelecionar={setCategoria} />}
        </div>
      )}

      <FormularioDespesa
        aberto={formulario.aberto}
        despesa={formulario.despesa}
        categorias={cats}
        fornecedores={fornecedores.dados || []}
        onFechar={() => setFormulario((f) => ({ ...f, aberto: false }))}
        onSalvo={(_, corpo) => {
          setFormulario((f) => ({ ...f, aberto: false }));
          const mesLancado = corpo.data.slice(0, 7);
          if (mesLancado !== mes) setMes(mesLancado); else despesas.recarregar();
        }}
      />
      <GerenciarCategorias
        aberto={gerirCategorias}
        categorias={cats}
        contagem={contagem}
        rota="/categorias-despesa"
        subtitulo="Agrupam as despesas e a comparação com a média"
        rotuloItem="lançamento(s) neste mês"
        exemplo="Embalagens"
        onFechar={() => setGerirCategorias(false)}
        onAlterado={() => { categorias.recarregar(); despesas.recarregar(); }}
      />
      <Confirmacao
        aberta={Boolean(excluir)}
        titulo="Excluir esta despesa?"
        descricao={excluir ? `${excluir.descricao} · ${formatarMoeda(excluir.valor)} em ${formatarDataIso(excluir.data)}. Essa ação não pode ser desfeita.` : ''}
        rotuloConfirmar="Excluir despesa"
        perigo
        ocupado={excluindo}
        onCancelar={() => setExcluir(null)}
        onConfirmar={confirmarExcluir}
      />
    </div>
  );
}
