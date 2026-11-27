import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarDays, Download, FileChartColumn, Printer } from 'lucide-react';
import Badge from '../components/ui/Badge.jsx';
import CabecalhoPagina from '../components/ui/CabecalhoPagina.jsx';
import Chips from '../components/ui/Chips.jsx';
import EstadoVazio from '../components/ui/EstadoVazio.jsx';
import GraficoBarras from '../components/ui/GraficoBarras.jsx';
import Logo from '../components/ui/Logo.jsx';
import { useApi } from '../hooks.js';
import { avisoExportacao, baixarCsv } from '../utils/csv.js';
import { useAviso } from '../contexts/AvisoContext.jsx';
import {
  formatarCompacto, formatarDataHoraCompleta, formatarDataIso, formatarMoeda, formatarNumero,
} from '../utils/formatadores.js';
import { iso } from '../utils/periodo.js';
import { RELATORIOS } from './relatorios/definicoes.js';
import CampoData from '../components/ui/CampoData.jsx';

const PERIODOS = [
  { valor: 'mes', rotulo: 'Este mês' },
  { valor: 'mesPassado', rotulo: 'Mês passado' },
  { valor: '30dias', rotulo: '30 dias' },
  { valor: '3meses', rotulo: '3 meses' },
  { valor: 'ano', rotulo: 'Este ano' },
  { valor: 'personalizado', rotulo: 'Personalizado', icone: CalendarDays },
];

const AGRUPAMENTOS = [
  { valor: 'DIA', rotulo: 'Por dia' },
  { valor: 'SEMANA', rotulo: 'Por semana' },
  { valor: 'MES', rotulo: 'Por mês' },
];

function intervalo(periodo, personalizado) {
  const hoje = new Date();
  const ini = new Date(hoje);
  let fim = new Date(hoje);
  if (periodo === 'mes') ini.setDate(1);
  if (periodo === 'mesPassado') { ini.setMonth(ini.getMonth() - 1, 1); fim = new Date(hoje.getFullYear(), hoje.getMonth(), 0); }
  if (periodo === '30dias') ini.setDate(ini.getDate() - 29);
  if (periodo === '3meses') ini.setMonth(ini.getMonth() - 2, 1);
  if (periodo === 'ano') ini.setMonth(0, 1);
  if (periodo === 'personalizado') return personalizado;
  return { inicio: iso(ini), fim: iso(fim) };
}

/** Valor de célula formatado para a tela. */
function Celula({ valor, formato }) {
  if (valor === '' || valor == null) return <span className="text-apoio-claro">{valor === '' ? '' : '—'}</span>;
  if (typeof valor === 'string' && formato !== 'classe' && formato !== 'situacao') return valor;
  switch (formato) {
    case 'moeda': return <span className="numero">{formatarMoeda(valor)}</span>;
    case 'numero': return <span className="numero">{formatarNumero(valor)}</span>;
    case 'pct': return <span className="numero">{Number(valor).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</span>;
    case 'resultado': return <span className={`numero ${valor >= 0 ? 'text-sucesso' : 'text-erro'}`}>{formatarMoeda(valor)}</span>;
    case 'classe': return <Badge tom={valor === 'A' ? 'vinho' : valor === 'B' ? 'info' : 'neutro'}>{valor}</Badge>;
    case 'situacao': return <Badge tom={valor === 'Normal' ? 'sucesso' : valor === 'Esgotado' ? 'perigo' : 'aviso'}>{valor}</Badge>;
    case 'barra': return (
      <span className="inline-flex items-center gap-2.5">
        <span className="h-1.5 w-20 rounded-full bg-[#ECE8DF]"><span className="block h-full rounded-full bg-garrafa" style={{ width: `${Math.min(100, valor)}%` }} /></span>
        <span className="numero w-11 text-right">{Number(valor).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</span>
      </span>
    );
    default: return valor;
  }
}

export default function Relatorios() {
  const avisar = useAviso();
  const [params, setParams] = useSearchParams();
  const rel = RELATORIOS.find((r) => r.id === params.get('relatorio')) || RELATORIOS[0];
  const [periodo, setPeriodo] = useState('mes');
  const [personalizado, setPersonalizado] = useState(() => intervalo('mes'));
  const [agrupamento, setAgrupamento] = useState('DIA');

  const datas = useMemo(() => intervalo(periodo, personalizado), [periodo, personalizado]);
  const datasValidas = datas.inicio && datas.fim && datas.inicio <= datas.fim;
  const consulta = useApi(datasValidas || rel.semPeriodo ? rel.rota(datas, agrupamento) : null);
  const linhas = useMemo(() => rel.linhas(consulta.dados), [rel, consulta.dados]);
  const textoPeriodo = rel.semPeriodo ? `Posição em ${formatarDataIso(iso(new Date()))}` : `${formatarDataIso(datas.inicio)} a ${formatarDataIso(datas.fim)}`;

  const escolher = (id) => setParams(id === RELATORIOS[0].id ? {} : { relatorio: id }, { replace: true });

  const exportar = async () => {
    const corpo = linhas.map((l) => rel.colunas.map((c) => c.valor(l, agrupamento)));
    const nome = `${rel.id}-${rel.semPeriodo ? iso(new Date()) : `${datas.inicio}_a_${datas.fim}`}`;
    const r = await baixarCsv(nome, rel.colunas.map((c) => c.rotulo), [...corpo, rel.total(linhas)]);
    const m = avisoExportacao(r, `Relatório "${rel.titulo}"`);
    if (m) avisar(m);
  };

  const resumo = linhas.length ? rel.resumo(consulta.dados, linhas) : [];
  const visiveis = rel.colunas.map((c, i) => ({ ...c, i })).filter((c) => !c.soCsv);
  const grafico = rel.grafico && linhas.length > 1 ? rel.grafico(linhas, agrupamento) : null;
  const total = linhas.length ? rel.total(linhas) : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="nao-imprimir">
        <CabecalhoPagina eyebrow="Financeiro" titulo="Relatórios" subtitulo="Consultas gerenciais com filtro de período, exportação e impressão." />
      </div>

      <div className="nao-imprimir grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5" role="tablist" aria-label="Relatórios">
        {RELATORIOS.map((r) => {
          const ativo = r.id === rel.id;
          return (
            <button key={r.id} type="button" role="tab" aria-selected={ativo} onClick={() => escolher(r.id)}
              className={`flex flex-col gap-2 rounded-card border p-4 text-left transition ${ativo ? 'border-garrafa bg-white shadow-elevada ring-1 ring-garrafa' : 'border-borda bg-white/70 hover:border-borda-forte hover:bg-white'}`}>
              <span className={`flex h-9 w-9 items-center justify-center rounded-[11px] ${ativo ? 'bg-garrafa text-white' : 'bg-garrafa-suave text-garrafa'}`}><r.icone size={18} /></span>
              <span className="text-[13.5px] font-semibold leading-snug">{r.titulo}</span>
              <span className="text-xs leading-snug text-apoio">{r.descricao}</span>
            </button>
          );
        })}
      </div>

      <section className="card p-0">
        {/* Cabeçalho que só aparece na impressão */}
        <div className="so-impressao border-b border-borda px-5 pb-4 pt-2">
          <Logo tamanho={17} />
          <p className="mt-3 font-titulo text-xl font-semibold">{rel.titulo}</p>
          <p className="text-xs text-apoio">{textoPeriodo} · emitido em {formatarDataHoraCompleta(new Date())}</p>
        </div>

        <div className="nao-imprimir flex flex-wrap items-center gap-3 border-b border-borda px-5 py-4">
          {rel.semPeriodo
            ? <p className="text-[13px] font-semibold text-apoio">{textoPeriodo}</p>
            : <Chips rotulo="Período" valor={periodo} onChange={setPeriodo} opcoes={PERIODOS} />}
          {!rel.semPeriodo && periodo === 'personalizado' && (
            <div className="flex items-center gap-2">
              <div className="w-[150px]"><CampoData id="rel-inicio" aria-label="Data inicial" tamanho="sm" valor={personalizado.inicio} max={personalizado.fim} onChange={(inicio) => setPersonalizado((p) => ({ ...p, inicio }))} /></div>
              <span className="text-xs text-apoio">até</span>
              <div className="w-[150px]"><CampoData id="rel-fim" aria-label="Data final" tamanho="sm" valor={personalizado.fim} min={personalizado.inicio} max={iso(new Date())} onChange={(fim) => setPersonalizado((p) => ({ ...p, fim }))} /></div>
            </div>
          )}
          {rel.agrupar && <Chips rotulo="Agrupar" valor={agrupamento} onChange={setAgrupamento} opcoes={AGRUPAMENTOS} />}
          <div className="ml-auto flex gap-2">
            <button type="button" className="btn-contorno" onClick={exportar} disabled={!linhas.length}><Download size={16} />Exportar CSV</button>
            <button type="button" className="btn-contorno" onClick={() => window.print()} disabled={!linhas.length}><Printer size={16} />Imprimir</button>
          </div>
        </div>

        {!rel.semPeriodo && !datasValidas && <p className="px-5 py-10 text-center text-sm text-apoio">A data inicial precisa ser antes da final.</p>}
        {consulta.erro && !consulta.dados && <EstadoVazio erro={consulta.erro} onTentarNovamente={consulta.recarregar} />}
        {consulta.carregando && !consulta.dados && datasValidas && (
          <div className="flex flex-col gap-2 p-5">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-10 animate-pulse rounded-[10px] bg-fundo" />)}</div>
        )}
        {consulta.dados && linhas.length === 0 && (
          <EstadoVazio icone={FileChartColumn} titulo="Sem dados no período" descricao="Escolha outro período ou confira se há lançamentos registrados." />
        )}

        {linhas.length > 0 && (
          <>
            <div className={`grid grid-cols-2 gap-px border-b border-borda bg-borda ${resumo.length === 3 ? 'md:grid-cols-3' : resumo.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-4'}`}>
              {resumo.map((r) => (
                <div key={r.rotulo} className="bg-white px-5 py-4">
                  <p className="flex items-center gap-2 text-xs text-apoio">{r.classe && <Celula valor={r.classe} formato="classe" />}{r.rotulo}</p>
                  <p className={`numero mt-1 truncate text-[19px] ${r.tom === 'positivo' ? 'text-sucesso' : r.tom === 'negativo' ? 'text-erro' : ''}`}>{r.valor}</p>
                  {r.detalhe && <p className="mt-0.5 text-xs text-apoio-claro">{r.detalhe}</p>}
                </div>
              ))}
            </div>

            {grafico && (
              <div className="border-b border-borda px-5 py-4">
                <GraficoBarras
                  pontos={grafico}
                  formatarEixo={formatarCompacto}
                  rotuloAcessivel={`Faturamento ${AGRUPAMENTOS.find((a) => a.valor === agrupamento).rotulo.toLowerCase()}`}
                  detalhe={(i) => (
                    <>
                      <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-vinho-claro">{grafico[i].rotuloCompleto}</p>
                      <p className="numero my-1 text-[19px]">{formatarMoeda(grafico[i].linha.faturamento)}</p>
                      <p className="text-white/80">{grafico[i].linha.vendas} vendas</p>
                    </>
                  )}
                />
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="tabela tabela-compacta">
                <thead>
                  <tr>{visiveis.map((c) => <th key={c.rotulo} className={c.direita ? 'text-right' : ''}>{c.rotulo}</th>)}</tr>
                </thead>
                <tbody>
                  {linhas.map((l, i) => (
                    <tr key={l.id ?? l.produtoId ?? l.periodo ?? l.mes ?? l.categoria ?? i}>
                      {visiveis.map((c) => (
                        <td key={c.rotulo} className={`${c.direita ? 'text-right' : ''} ${c.forte ? 'font-semibold' : ''}`}><Celula valor={c.valor(l, agrupamento)} formato={c.formato} /></td>
                      ))}
                    </tr>
                  ))}
                </tbody>
                {total && (
                  <tfoot>
                    <tr className="bg-fundo/70">
                      {visiveis.map((c) => (
                        <td key={c.rotulo} className={`border-t border-borda-forte py-3 font-semibold ${c.direita ? 'text-right' : ''}`}>
                          <Celula valor={total[c.i]} formato={['classe', 'situacao', 'barra'].includes(c.formato) ? 'pct' : c.formato} />
                        </td>
                      ))}
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
