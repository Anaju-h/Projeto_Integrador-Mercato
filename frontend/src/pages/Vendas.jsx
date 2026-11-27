import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Ban, CalendarDays, ChevronLeft, ChevronRight, Download, Receipt, Search, X } from 'lucide-react';
import Badge from '../components/ui/Badge.jsx';
import CabecalhoPagina from '../components/ui/CabecalhoPagina.jsx';
import Chips from '../components/ui/Chips.jsx';
import Gaveta from '../components/ui/Gaveta.jsx';
import EstadoVazio from '../components/ui/EstadoVazio.jsx';
import MensagemErro from '../components/ui/MensagemErro.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useApi } from '../hooks.js';
import { api } from '../services/api.js';
import {
  FORMAS_PAGAMENTO, SITUACOES_VENDA, formatarDataHoraCompleta, formatarDataHoraCurta, formatarMoeda,
} from '../utils/formatadores.js';
import { rotuloLongo } from '../utils/periodo.js';
import { avisoExportacao, baixarCsv } from '../utils/csv.js';
import { useAviso } from '../contexts/AvisoContext.jsx';

const FILTROS = [
  { valor: '', rotulo: 'Todas' },
  { valor: 'CONCLUIDA', rotulo: 'Concluídas' },
  { valor: 'CANCELADA', rotulo: 'Canceladas' },
];

/** Card pequeno de resumo no topo da página. */
function Resumo({ rotulo, valor, selo }) {
  return (
    <div className="card flex flex-col gap-2 px-[18px] py-4">
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-[12.5px] text-apoio">{rotulo}</p>
        <span className="flex-none">{selo}</span>
      </div>
      <p className="numero truncate text-[21px]">{valor}</p>
    </div>
  );
}

/**
 * Baixa um CSV com TODAS as vendas que batem com os filtros (não só a página atual).
 * Separador ";" abre direto no Excel em pt-BR.
 */
async function exportarCsv(filtros, avisar) {
  const cabecalho = ['Venda', 'Data', 'Cliente', 'Operador', 'Itens', 'Pagamento', 'Desconto', 'Total', 'Situação'];
  let quantidade = 0;
  const buscar = async () => {
    const vendas = await api.get(`/vendas/exportar${filtros.toString() ? `?${filtros}` : ''}`);
    quantidade = vendas.length;
    return vendas.map((v) => [
      v.id, formatarDataHoraCompleta(v.dataHora), v.cliente || 'Cliente avulso', v.operador, v.quantidadeItens,
      FORMAS_PAGAMENTO[v.formaPagamento], v.desconto, v.total, SITUACOES_VENDA[v.status].rotulo,
    ]);
  };
  try {
    const r = await baixarCsv(`vendas-${new Date().toISOString().slice(0, 10)}`, cabecalho, buscar);
    const m = avisoExportacao(r, 'Arquivo de vendas');
    if (m) avisar(m, { detalhe: `${quantidade} ${quantidade === 1 ? 'venda exportada' : 'vendas exportadas'}` });
  } catch (falha) {
    avisar('Não foi possível exportar', { detalhe: falha.message, tom: 'erro' });
  }
}

function DetalheVenda({ id, onFechar, onCancelada }) {
  const { ehAdmin } = useAuth();
  const venda = useApi(id ? `/vendas/${id}` : null);
  const [confirmando, setConfirmando] = useState(false);
  const [erro, setErro] = useState('');
  const [cancelando, setCancelando] = useState(false);
  const v = venda.dados;

  useEffect(() => { setConfirmando(false); setErro(''); }, [id]);

  const cancelar = async () => {
    setCancelando(true);
    setErro('');
    try {
      await api.post(`/vendas/${id}/cancelar`);
      onCancelada(id);
      venda.recarregar();
      setConfirmando(false);
    } catch (e) {
      setErro(e.message);
    } finally {
      setCancelando(false);
    }
  };

  const podeCancelar = ehAdmin && v && v.status !== 'CANCELADA';
  const rodape = podeCancelar && (
    confirmando ? (
      <div className="flex flex-col gap-3">
        <p className="text-[13px] text-apoio">Cancelar a venda <b className="text-tinta">#{v.id}</b>? Os produtos voltam para o estoque.</p>
        <div className="flex gap-2">
          <button type="button" className="btn flex-1 bg-erro hover:bg-[#8A2317]" onClick={cancelar} disabled={cancelando}>
            {cancelando ? 'Cancelando…' : 'Sim, cancelar venda'}
          </button>
          <button type="button" className="btn-contorno" onClick={() => setConfirmando(false)}>Voltar</button>
        </div>
      </div>
    ) : (
      <button type="button" className="btn-contorno w-full text-erro" onClick={() => setConfirmando(true)}><Ban size={16} />Cancelar venda</button>
    )
  );

  return (
    <Gaveta
      aberta={Boolean(id)}
      onFechar={onFechar}
      titulo={v ? `Venda #${v.id}` : 'Venda'}
      subtitulo={v && formatarDataHoraCompleta(v.dataHora)}
      rodape={rodape}
    >
      {venda.carregando && !v && <div className="h-40 animate-pulse rounded-card bg-fundo" />}
      <MensagemErro>{venda.erro || erro}</MensagemErro>
      {v && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap gap-2">
            <Badge tom={SITUACOES_VENDA[v.status].tom}>{SITUACOES_VENDA[v.status].rotulo}</Badge>
            <Badge>{FORMAS_PAGAMENTO[v.formaPagamento]}</Badge>
          </div>
          <dl className="grid grid-cols-2 gap-3 rounded-card bg-fundo p-4 text-sm">
            <div><dt className="text-xs text-apoio-claro">Cliente</dt><dd className="mt-0.5 font-semibold">{v.cliente || 'Cliente avulso'}</dd></div>
            <div><dt className="text-xs text-apoio-claro">Atendido por</dt><dd className="mt-0.5 font-semibold">{v.usuario}</dd></div>
          </dl>
          <div>
            <p className="eyebrow">Itens</p>
            <ul className="divide-y divide-borda">
              {v.itens.map((it) => (
                <li key={it.produtoId} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{it.descricao}</p>
                    <p className="text-xs text-apoio">{it.quantidade} × {formatarMoeda(it.precoUnitario)}</p>
                  </div>
                  <span className="numero">{formatarMoeda(it.subtotal)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-2 border-t border-dashed border-borda-forte pt-4 text-sm">
            <div className="flex justify-between text-apoio"><span>Subtotal</span><span className="tabular-nums">{formatarMoeda(v.total + v.desconto)}</span></div>
            <div className="flex justify-between text-apoio"><span>Desconto</span><span className="tabular-nums">{formatarMoeda(v.desconto)}</span></div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="font-titulo text-base font-semibold">Total</span>
              <span className={`numero text-[26px] ${v.status === 'CANCELADA' ? 'text-apoio-claro line-through' : ''}`}>{formatarMoeda(v.total)}</span>
            </div>
          </div>
        </div>
      )}
    </Gaveta>
  );
}

export default function Vendas() {
  const avisar = useAviso();
  const { ehAdmin } = useAuth();
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState(() => params.get('status') || '');
  const [busca, setBusca] = useState(() => params.get('busca') || '');
  const [buscaAplicada, setBuscaAplicada] = useState(() => params.get('busca') || '');
  const [pagina, setPagina] = useState(1);
  const vendaInicial = Number(params.get('venda'));
  const [aberta, setAberta] = useState(() => Number.isSafeInteger(vendaInicial) && vendaInicial > 0 ? vendaInicial : null);
  const data = params.get('data') || '';
  const buscaUrl = params.get('busca');
  const vendaUrl = Number(params.get('venda'));
  useEffect(() => { if (buscaUrl != null) { setBusca(buscaUrl); setBuscaAplicada(buscaUrl); setPagina(1); } }, [buscaUrl]);
  useEffect(() => { if (Number.isSafeInteger(vendaUrl) && vendaUrl > 0) setAberta(vendaUrl); }, [vendaUrl]);

  // espera o usuário parar de digitar (300ms) antes de buscar
  useEffect(() => {
    const t = setTimeout(() => { setBuscaAplicada(busca); setPagina(1); }, 300);
    return () => clearTimeout(t);
  }, [busca]);

  const filtros = useMemo(() => {
    const q = new URLSearchParams();
    if (status) q.set('status', status);
    if (buscaAplicada) q.set('busca', buscaAplicada);
    if (data) q.set('data', data);
    return q;
  }, [status, buscaAplicada, data]);
  const consulta = `/vendas?${new URLSearchParams([['pagina', String(pagina)], ...filtros])}`;
  const [exportando, setExportando] = useState(false);
  const exportar = async () => {
    setExportando(true);
    try { await exportarCsv(filtros, avisar); } finally { setExportando(false); }
  };

  const lista = useApi(consulta);
  const d = lista.dados;
  const r = d?.resumo;

  const trocarStatus = (s) => { setStatus(s); setPagina(1); };
  const limparData = () => { params.delete('data'); setParams(params); setPagina(1); };

  return (
    <>
      <CabecalhoPagina eyebrow="Operação" titulo="Vendas" subtitulo={d ? `${d.total} ${d.total === 1 ? 'venda encontrada' : 'vendas encontradas'}${ehAdmin && d.totalFiltrado != null ? ` · ${formatarMoeda(d.totalFiltrado)}` : ''}` : lista.erro ? 'Sem conexão com o servidor' : 'Carregando…'}>
        {ehAdmin && <button type="button" className="btn-contorno" onClick={exportar} disabled={!d?.total || exportando}
          title={d?.total ? `Exporta as ${d.total} vendas do filtro atual` : undefined}><Download size={16} />{exportando ? 'Exportando…' : 'Exportar'}</button>}
      </CabecalhoPagina>

      {ehAdmin && (
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Resumo">
        <Resumo rotulo="Hoje" valor={r ? formatarMoeda(r.hoje.valor) : '—'} selo={r && <Badge>{r.hoje.quantidade} vendas</Badge>} />
        <Resumo rotulo="Últimos 7 dias" valor={r ? formatarMoeda(r.semana.valor) : '—'} selo={r && <Badge tom="info">{r.semana.quantidade} vendas</Badge>} />
        <Resumo rotulo="Ticket médio (7 dias)" valor={r ? formatarMoeda(r.semana.quantidade ? r.semana.valor / r.semana.quantidade : 0) : '—'} selo={r && <Badge tom="info">por venda</Badge>} />
        <Resumo rotulo="Canceladas" valor={r ? r.canceladas.quantidade : '—'} selo={r && <Badge>7 dias</Badge>} />
      </section>
      )}

      <section className="card overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-[18px] py-4">
          <Chips rotulo="Situação" opcoes={FILTROS} valor={status} onChange={trocarStatus} />
          <div className="flex flex-wrap items-center gap-2.5">
            {data && (
              <span className="inline-flex h-[38px] items-center gap-2 rounded-[11px] border border-borda-forte bg-white pl-3 pr-1.5 text-[13px] font-semibold">
                <CalendarDays size={15} className="text-apoio" />{rotuloLongo(data)}
                <button type="button" onClick={limparData} aria-label="Remover filtro de data" className="rounded-lg p-1 text-apoio hover:bg-fundo hover:text-tinta"><X size={14} /></button>
              </span>
            )}
            <label className="flex h-[38px] w-[260px] items-center gap-2 rounded-[11px] border border-borda-forte bg-white px-3 text-apoio-claro focus-within:border-cobre focus-within:ring-4 focus-within:ring-cobre/15">
              <Search size={16} />
              <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Nº da venda ou cliente" aria-label="Buscar venda"
                className="w-full bg-transparent text-[13px] text-tinta outline-none placeholder:text-apoio-claro focus-visible:ring-0" />
            </label>
          </div>
        </div>


        <div className={`overflow-x-auto transition-opacity ${lista.carregando ? 'opacity-60' : ''}`}>
          <table className="tabela">
            <thead>
              <tr><th>Venda</th><th>Data</th><th>Cliente</th><th className="text-right">Itens</th><th>Pagamento</th><th className="text-right">Total</th><th>Situação</th><th className="w-10"><span className="sr-only">Abrir</span></th></tr>
            </thead>
            <tbody>
              {d?.itens.map((v) => (
                <tr key={v.id} className="group cursor-pointer" onClick={() => setAberta(v.id)}>
                  <td className="font-semibold">#{v.id}</td>
                  <td className="text-apoio">{formatarDataHoraCurta(v.dataHora)}</td>
                  <td className={v.cliente ? '' : 'text-apoio'}>{v.cliente || 'Cliente avulso'}</td>
                  <td className="text-right">{v.quantidadeItens}</td>
                  <td className="text-apoio">{FORMAS_PAGAMENTO[v.formaPagamento]}</td>
                  <td className={`text-right font-semibold ${v.status === 'CANCELADA' ? 'text-apoio-claro line-through' : ''}`}>{formatarMoeda(v.total)}</td>
                  <td><Badge tom={SITUACOES_VENDA[v.status].tom}>{SITUACOES_VENDA[v.status].rotulo}</Badge></td>
                  <td className="text-right">
                    <button type="button" aria-label={`Ver detalhes da venda ${v.id}`} onClick={(e) => { e.stopPropagation(); setAberta(v.id); }}
                      className="rounded-lg p-1.5 text-apoio-claro transition group-hover:translate-x-0.5 group-hover:text-tinta">
                      <ChevronRight size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {lista.erro && <EstadoVazio erro={lista.erro} onTentarNovamente={lista.recarregar} />}
          {!lista.erro && d && d.itens.length === 0 && (
            <EstadoVazio icone={Receipt} titulo="Nenhuma venda encontrada"
              descricao={status || buscaAplicada || data ? 'Tente outro filtro ou limpe a busca.' : 'As vendas registradas aparecem aqui.'} />
          )}
        </div>

        {d && d.total > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-borda px-[18px] py-3">
            <span className="text-[12.5px] text-apoio">Página {d.pagina} de {d.paginas} · {d.total} vendas</span>
            <div className="flex gap-1.5">
              <button type="button" className="btn-contorno h-9 px-3" disabled={pagina <= 1} onClick={() => setPagina((p) => p - 1)} aria-label="Página anterior"><ChevronLeft size={16} /></button>
              <button type="button" className="btn-contorno h-9 px-3" disabled={pagina >= d.paginas} onClick={() => setPagina((p) => p + 1)} aria-label="Próxima página"><ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </section>

      <DetalheVenda key={aberta} id={aberta} onFechar={() => {
        setAberta(null);
        if (params.has('venda')) {
          const novos = new URLSearchParams(params);
          novos.delete('venda');
          setParams(novos, { replace: true });
        }
      }} onCancelada={() => lista.recarregar()} />
    </>
  );
}
