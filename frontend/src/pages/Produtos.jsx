import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle, ArrowLeftRight, Boxes, Coins, Network, Package, PackageX, Pencil, Plus, Search, Tags, Trash2,
} from 'lucide-react';
import Badge from '../components/ui/Badge.jsx';
import CabecalhoPagina from '../components/ui/CabecalhoPagina.jsx';
import CampoBusca from '../components/ui/CampoBusca.jsx';
import Chips from '../components/ui/Chips.jsx';
import Confirmacao from '../components/ui/Confirmacao.jsx';
import EstadoVazio from '../components/ui/EstadoVazio.jsx';
import Kpi from '../components/ui/Kpi.jsx';
import MenuAcoes from '../components/ui/MenuAcoes.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useAviso } from '../contexts/AvisoContext.jsx';
import { useApi } from '../hooks.js';
import { api } from '../services/api.js';
import { situacaoEstoque } from '../utils/estoque.js';
import { semAcento as sem } from '../utils/texto.js';
import { formatarMoeda, formatarMoedaInteira, formatarNumero } from '../utils/formatadores.js';
import FormularioProduto from './produtos/FormularioProduto.jsx';
import GerenciarCategorias from '../components/cadastro/GerenciarCategorias.jsx';
import MovimentarEstoque from './produtos/MovimentarEstoque.jsx';
import Seletor from '../components/ui/Seletor.jsx';

const SITUACOES = {
  NORMAL: { rotulo: 'Normal', tom: 'sucesso' },
  BAIXO: { rotulo: 'Abaixo do mínimo', tom: 'aviso' },
  ESGOTADO: { rotulo: 'Esgotado', tom: 'perigo' },
  SERVICO: { rotulo: 'Serviço', tom: 'neutro' },
};

const FILTROS = [
  { valor: '', rotulo: 'Todos' },
  { valor: 'BAIXO', rotulo: 'Abaixo do mínimo' },
  { valor: 'ESGOTADO', rotulo: 'Esgotados' },
];

/** Barra estoque atual × mínimo (o mínimo fica marcado em 1/3 da barra). */
function BarraEstoque({ p }) {
  if (p.tipo === 'SERVICO') return <span className="text-apoio-claro">—</span>;
  const s = situacaoEstoque(p);
  const escala = Math.max(p.estoqueMinimo * 3, p.estoqueAtual, 1);
  const cor = s === 'NORMAL' ? 'bg-garrafa' : s === 'BAIXO' ? 'bg-aviso' : 'bg-erro';
  return (
    <div className="flex items-center gap-3">
      <span className="numero w-10 text-right">{formatarNumero(p.estoqueAtual)}</span>
      <div className="relative h-1.5 w-24 rounded-full bg-[#ECE8DF]" title={`Mínimo: ${p.estoqueMinimo}`}>
        <div className={`h-full rounded-full ${cor}`} style={{ width: `${Math.min(100, (p.estoqueAtual / escala) * 100)}%` }} />
        {p.estoqueMinimo > 0 && <span className="absolute -top-1 h-3.5 w-px bg-tinta/40" style={{ left: `${(p.estoqueMinimo / escala) * 100}%` }} aria-hidden="true" />}
      </div>
      <span className="text-xs text-apoio-claro">mín. {p.estoqueMinimo}</span>
    </div>
  );
}

export default function Produtos() {
  const { ehAdmin } = useAuth();
  const avisar = useAviso();
  const [params, setParams] = useSearchParams();
  const situacao = params.get('situacao') || '';
  const [categoria, setCategoria] = useState('');
  const [busca, setBusca] = useState(() => params.get('busca') || '');
  const buscaUrl = params.get('busca');
  useEffect(() => { if (buscaUrl != null) setBusca(buscaUrl); }, [buscaUrl]);

  const produtos = useApi('/produtos');
  const indice = useApi(ehAdmin ? '/produtos/indice' : null);
  const categorias = useApi('/categorias');
  const fornecedores = useApi(ehAdmin ? '/fornecedores' : null);

  const [formulario, setFormulario] = useState({ aberto: false, produto: null });
  const [movimentar, setMovimentar] = useState({ aberto: false, produto: null });
  const [gerirCategorias, setGerirCategorias] = useState(false);
  const [inativar, setInativar] = useState(null);
  const [inativando, setInativando] = useState(false);

  const lista = useMemo(() => produtos.dados || [], [produtos.dados]);
  const cats = useMemo(() => categorias.dados || [], [categorias.dados]);

  const contagemPorCategoria = useMemo(() => lista.reduce((acc, p) => ({ ...acc, [p.categoriaId]: (acc[p.categoriaId] || 0) + 1 }), {}), [lista]);

  const resumo = useMemo(() => {
    const fisicos = lista.filter((p) => p.tipo === 'FISICO');
    return {
      total: lista.length,
      baixo: fisicos.filter((p) => situacaoEstoque(p) === 'BAIXO').length,
      esgotado: fisicos.filter((p) => situacaoEstoque(p) === 'ESGOTADO').length,
      valor: fisicos.reduce((s, p) => s + p.estoqueAtual * Number(p.precoCusto ?? 0), 0),
      semCusto: fisicos.some((p) => p.estoqueAtual > 0 && p.precoCusto == null),
      unidades: fisicos.reduce((s, p) => s + p.estoqueAtual, 0),
    };
  }, [lista]);

  const filtrados = useMemo(() => {
    const termo = sem(busca.trim());
    return lista.filter((p) => (!categoria || String(p.categoriaId) === categoria)
      && (!situacao || situacaoEstoque(p) === situacao)
      && (!termo || sem(p.descricao).includes(termo) || sem(p.codigo).includes(termo)));
  }, [lista, categoria, situacao, busca]);

  const mudarSituacao = (v) => setParams(v ? { situacao: v } : {}, { replace: true });
  const filtrando = Boolean(categoria || situacao || busca);
  const limpar = () => { setCategoria(''); setBusca(''); mudarSituacao(''); };

  const confirmarInativar = async () => {
    setInativando(true);
    try {
      await api.patch(`/produtos/${inativar.id}/inativar`);
      avisar('Produto inativado', { detalhe: inativar.descricao });
      setInativar(null);
      produtos.recarregar();
    } catch (e) {
      avisar(e.message, { tom: 'erro' });
    } finally {
      setInativando(false);
    }
  };

  const carregandoInicio = produtos.carregando && !produtos.dados;

  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina eyebrow="Cadastros" titulo="Produtos e estoque" subtitulo="Prateleira, serviços e o quanto falta para repor.">
        {ehAdmin && <button type="button" className="btn-contorno" onClick={() => setGerirCategorias(true)}><Tags size={16} />Categorias</button>}
        {ehAdmin && (
          <button type="button" className="btn-contorno" onClick={() => setMovimentar({ aberto: true, produto: null })} disabled={!lista.some((p) => p.tipo === 'FISICO')}>
            <ArrowLeftRight size={16} />Movimentar estoque
          </button>
        )}
        {ehAdmin && <button type="button" className="btn-acao" onClick={() => setFormulario({ aberto: true, produto: null })}><Plus size={16} />Novo produto</button>}
      </CabecalhoPagina>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Kpi rotulo="Produtos ativos" valor={produtos.dados ? resumo.total : '—'} formatar={formatarNumero} icone={Package} detalhe={produtos.dados ? `${cats.length} categoria(s)` : ''} />
        <Kpi rotulo="Abaixo do mínimo" valor={produtos.dados ? resumo.baixo : '—'} formatar={formatarNumero} icone={AlertTriangle} tom="aviso" detalhe="Hora de repor" />
        <Kpi rotulo="Esgotados" valor={produtos.dados ? resumo.esgotado : '—'} formatar={formatarNumero} icone={PackageX} tom="perigo" detalhe="Sem unidades" />
        {ehAdmin ? (
          <Kpi rotulo="Valor em estoque" valor={produtos.dados ? resumo.valor : '—'} formatar={formatarMoedaInteira} icone={Coins} tom="cobre" detalhe={resumo.semCusto ? 'Há produtos sem custo informado' : 'Pelo preço de custo'} />
        ) : (
          <Kpi rotulo="Unidades em estoque" valor={produtos.dados ? resumo.unidades : '—'} formatar={formatarNumero} icone={Boxes} tom="cobre" detalhe="Somando todos os produtos" />
        )}
      </div>

      <section className="card p-0">
        <div className="flex flex-wrap items-center gap-3 border-b border-borda px-5 py-4">
          <Chips rotulo="Situação do estoque" valor={situacao} onChange={mudarSituacao} opcoes={FILTROS} />
          <div className="w-[200px]">
            <Seletor id="filtro-categoria" aria-label="Categoria" tamanho="sm" valor={categoria} onChange={setCategoria}
              opcoes={[{ valor: '', rotulo: 'Todas as categorias' }, ...cats.map((c) => ({ valor: String(c.id), rotulo: c.nome }))]} />
          </div>
          <CampoBusca id="busca-produto" valor={busca} onChange={setBusca} placeholder="Buscar por nome ou código" />
        </div>

        {produtos.erro && !produtos.dados && <EstadoVazio erro={produtos.erro} onTentarNovamente={produtos.recarregar} />}

        {carregandoInicio && (
          <div className="flex flex-col gap-2 p-5">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-11 animate-pulse rounded-[10px] bg-fundo" />)}</div>
        )}

        {produtos.dados && lista.length === 0 && (
          <EstadoVazio icone={Boxes} titulo="Nenhum produto cadastrado" descricao="Cadastre os itens da prateleira e os serviços para começar a vender e controlar o estoque.">
            {ehAdmin && <button type="button" className="btn-acao" onClick={() => setFormulario({ aberto: true, produto: null })}><Plus size={16} />Cadastrar o primeiro</button>}
          </EstadoVazio>
        )}

        {produtos.dados && lista.length > 0 && filtrados.length === 0 && (
          <EstadoVazio icone={Search} titulo="Nada encontrado" descricao="Nenhum produto com esses filtros.">
            <button type="button" className="btn-contorno" onClick={limpar}>Limpar filtros</button>
          </EstadoVazio>
        )}

        {filtrados.length > 0 && (
          <div className="overflow-x-auto">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Categoria</th>
                  <th className="text-right">Preço</th>
                  <th>Estoque</th>
                  <th>Situação</th>
                  {ehAdmin && <th className="w-12"><span className="sr-only">Ações</span></th>}
                </tr>
              </thead>
              <tbody>
                {filtrados.map((p) => {
                  const s = SITUACOES[situacaoEstoque(p)];
                  return (
                    <tr key={p.id}>
                      <td>
                        <p className="font-semibold">{p.descricao}</p>
                        <p className="text-xs text-apoio-claro">Cód. {p.codigo}{p.fornecedor ? ` · ${p.fornecedor}` : ''}</p>
                      </td>
                      <td className="text-apoio">{p.categoria || cats.find((c) => c.id === p.categoriaId)?.nome || '—'}</td>
                      <td className="numero text-right">{formatarMoeda(p.precoVenda)}</td>
                      <td><BarraEstoque p={p} /></td>
                      <td><Badge tom={s.tom}>{s.rotulo}</Badge></td>
                      {ehAdmin && (
                        <td className="text-right">
                          <MenuAcoes rotulo={`Ações de ${p.descricao}`} acoes={[
                            p.tipo === 'FISICO' && { rotulo: 'Movimentar estoque', icone: ArrowLeftRight, onClick: () => setMovimentar({ aberto: true, produto: p }) },
                            { rotulo: 'Editar', icone: Pencil, onClick: () => setFormulario({ aberto: true, produto: p }) },
                            { rotulo: 'Inativar', icone: Trash2, perigo: true, onClick: () => setInativar(p) },
                          ]} />
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-borda px-5 py-3 text-xs text-apoio">
              <span>{filtrando ? `${filtrados.length} de ${lista.length} produto(s)` : `${lista.length} produto(s)`}</span>
              {ehAdmin && indice.dados && (
                <span className="inline-flex items-center gap-1.5" title="Estrutura de dados usada para organizar e buscar o catálogo">
                  <Network size={13} className="text-garrafa" />
                  Catálogo em árvore AVL: {indice.dados.produtos} produtos · altura {indice.dados.alturaPorNome}
                  {' '}(mínimo possível {indice.dados.alturaMinimaPorNome}) · {indice.dados.palavrasIndexadas} palavras indexadas
                </span>
              )}
            </div>
          </div>
        )}
      </section>

      <FormularioProduto
        aberto={formulario.aberto}
        produto={formulario.produto}
        categorias={cats}
        fornecedores={fornecedores.dados || []}
        onFechar={() => setFormulario((f) => ({ ...f, aberto: false }))}
        onSalvo={() => { setFormulario((f) => ({ ...f, aberto: false })); produtos.recarregar(); }}
      />
      <MovimentarEstoque
        aberto={movimentar.aberto}
        produtoInicial={movimentar.produto}
        produtos={lista}
        onFechar={() => setMovimentar((m) => ({ ...m, aberto: false }))}
        onSalvo={() => { setMovimentar((m) => ({ ...m, aberto: false })); produtos.recarregar(); }}
      />
      <GerenciarCategorias
        aberto={gerirCategorias}
        categorias={cats}
        contagem={contagemPorCategoria}
        onFechar={() => setGerirCategorias(false)}
        onAlterado={() => { categorias.recarregar(); produtos.recarregar(); }}
      />
      <Confirmacao
        aberta={Boolean(inativar)}
        titulo={`Inativar "${inativar?.descricao}"?`}
        descricao="O produto sai da lista e não pode mais ser vendido. As vendas antigas continuam no histórico."
        rotuloConfirmar="Inativar produto"
        perigo
        ocupado={inativando}
        onCancelar={() => setInativar(null)}
        onConfirmar={confirmarInativar}
      />
    </div>
  );
}
