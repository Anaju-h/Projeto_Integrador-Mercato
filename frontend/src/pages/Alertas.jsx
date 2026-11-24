import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight, CheckCheck, ChevronDown, CircleCheck, Database, SquareFunction, Lightbulb, PartyPopper, RotateCcw,
} from 'lucide-react';
import Badge from '../components/ui/Badge.jsx';
import CabecalhoPagina from '../components/ui/CabecalhoPagina.jsx';
import Chips from '../components/ui/Chips.jsx';
import EstadoVazio from '../components/ui/EstadoVazio.jsx';
import { useAlertas } from '../contexts/AlertasContext.jsx';
import { useAviso } from '../contexts/AvisoContext.jsx';
import { useApi } from '../hooks.js';
import { api } from '../services/api.js';
import { TIPOS_ALERTA, destinoDoAlerta, tipoAlerta } from '../utils/alertas.js';
import { formatarDataHoraCompleta, formatarDataHoraCurta } from '../utils/formatadores.js';

const PASSOS = [
  { campo: 'dadosEntrada', rotulo: 'O que o sistema leu', icone: Database },
  { campo: 'regra', rotulo: 'Regra aplicada', icone: SquareFunction },
  { campo: 'resultado', rotulo: 'Conclusão', icone: Lightbulb },
];

/** Card de um alerta. Aberto, mostra a justificativa em três passos (RF10). */
function CardAlerta({ a, aberto, onAlternar, onResolver, onReabrir, destaque }) {
  const t = tipoAlerta(a.tipo);
  const destino = destinoDoAlerta(a);
  const ref = useRef(null);
  const novo = a.status === 'ATIVO';
  const resolvido = a.status === 'RESOLVIDO';

  useEffect(() => {
    if (destaque) ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [destaque]);

  return (
    <article ref={ref} className={`rounded-card border bg-white transition ${destaque ? 'border-mel-borda shadow-elevada' : 'border-borda shadow-suave'} ${resolvido ? 'opacity-80' : ''}`}>
      <button type="button" onClick={onAlternar} aria-expanded={aberto} className="flex w-full items-start gap-3.5 p-4 text-left sm:p-5">
        <span className={`flex h-10 w-10 flex-none items-center justify-center rounded-[12px] ${resolvido ? 'bg-fundo text-apoio' : 'bg-mel-suave text-mel-icone'}`}><t.icone size={19} /></span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <Badge tom={resolvido ? 'neutro' : 'ia'} pequeno>{t.rotulo.toUpperCase()}</Badge>
            {novo && <Badge tom="vinho" pequeno>NOVO</Badge>}
            {resolvido && <Badge tom="sucesso" pequeno>RESOLVIDO</Badge>}
            <span className="text-xs text-apoio-claro">{a.criadoEm ? formatarDataHoraCurta(a.criadoEm) : ''}</span>
          </span>
          <span className="mt-1.5 block text-[15px] font-semibold">{a.titulo}</span>
          <span className="mt-0.5 block text-[13px] text-apoio">{a.resultado || a.dadosEntrada}</span>
        </span>
        <ChevronDown size={18} className={`mt-2 flex-none text-apoio-claro transition-transform ${aberto ? 'rotate-180' : ''}`} />
      </button>

      {aberto && (
        <div className="border-t border-borda px-4 pb-4 pt-4 sm:px-5">
          <p className="eyebrow mb-3">Por que este alerta?</p>
          <ol className="grid gap-2.5 md:grid-cols-3">
            {PASSOS.map(({ campo, rotulo, icone: Icone }, i) => (
              <li key={campo} className="relative rounded-[14px] bg-fundo p-3.5">
                <p className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-wide text-apoio">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10.5px] text-tinta shadow-suave">{i + 1}</span>
                  <Icone size={13} />{rotulo}
                </p>
                <p className="mt-2 whitespace-pre-line text-[13px] leading-relaxed">{a[campo] || '—'}</p>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {destino && <Link to={destino.para} className="btn-contorno">{destino.rotulo}<ArrowRight size={15} /></Link>}
            {!resolvido && <button type="button" className="btn" onClick={onResolver}><CircleCheck size={16} />Marcar como resolvido</button>}
            {resolvido && <button type="button" className="btn-contorno" onClick={onReabrir}><RotateCcw size={15} />Reabrir</button>}
            {a.criadoEm && <span className="ml-auto text-xs text-apoio-claro">Gerado em {formatarDataHoraCompleta(a.criadoEm)}</span>}
          </div>
        </div>
      )}
    </article>
  );
}

export default function Alertas() {
  const avisar = useAviso();
  const [params, setParams] = useSearchParams();
  const destacado = Number(params.get('alerta')) || null;
  const pendentes = useAlertas();
  const [situacao, setSituacao] = useState('PENDENTES');
  const [tipo, setTipo] = useState('');
  const [abertos, setAbertos] = useState(() => new Set(destacado ? [destacado] : []));
  const resolvidos = useApi(situacao === 'RESOLVIDOS' ? '/alertas?status=RESOLVIDO' : null);

  useEffect(() => { if (destacado) setAbertos((s) => new Set(s).add(destacado)); }, [destacado]);

  // Abrir a tela não "lê" os alertas sozinho; abrir um card marca aquele como visto.
  const alternar = (a) => {
    setAbertos((s) => { const n = new Set(s); if (n.has(a.id)) n.delete(a.id); else n.add(a.id); return n; });
    if (a.status === 'ATIVO') pendentes.mudarStatus([a.id], 'VISTO').catch(() => {});
    if (destacado) setParams({}, { replace: true });
  };

  const resolver = async (a) => {
    try {
      await pendentes.mudarStatus([a.id], 'RESOLVIDO');
      avisar('Alerta resolvido', { detalhe: a.titulo });
    } catch (e) {
      avisar(e.message, { tom: 'erro' });
    }
  };

  const reabrir = async (a) => {
    try {
      await api.patch('/alertas/status', { ids: [a.id], status: 'VISTO' });
      avisar('Alerta reaberto', { detalhe: a.titulo });
      resolvidos.recarregar();
      pendentes.recarregar();
    } catch (e) {
      avisar(e.message, { tom: 'erro' });
    }
  };

  const marcarTodos = () => {
    const ids = pendentes.lista.filter((a) => a.status === 'ATIVO').map((a) => a.id);
    pendentes.mudarStatus(ids, 'VISTO').then(() => avisar(`${ids.length} alerta(s) marcados como vistos`)).catch((e) => avisar(e.message, { tom: 'erro' }));
  };

  const fonte = situacao === 'PENDENTES' ? pendentes : resolvidos;
  const base = useMemo(() => (situacao === 'PENDENTES' ? pendentes.lista : resolvidos.dados || []), [situacao, pendentes.lista, resolvidos.dados]);
  const contagem = useMemo(() => base.reduce((acc, a) => ({ ...acc, [a.tipo]: (acc[a.tipo] || 0) + 1 }), {}), [base]);
  const lista = tipo ? base.filter((a) => a.tipo === tipo) : base;

  const opcoesTipo = [{ valor: '', rotulo: `Todos (${base.length})` }].concat(
    Object.entries(TIPOS_ALERTA).filter(([k]) => contagem[k]).map(([k, v]) => ({ valor: k, rotulo: `${v.curto} (${contagem[k]})` })),
  );

  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina eyebrow="Dia a dia" titulo="Alertas" subtitulo="Avisos gerados pelas regras do sistema, cada um com a sua justificativa.">
        {situacao === 'PENDENTES' && pendentes.novos > 0 && (
          <button type="button" className="btn-contorno" onClick={marcarTodos}><CheckCheck size={16} />Marcar todos como vistos</button>
        )}
      </CabecalhoPagina>

      <div className="flex flex-wrap items-center gap-3">
        <Chips rotulo="Situação" valor={situacao} onChange={(v) => { setSituacao(v); setTipo(''); }}
          opcoes={[{ valor: 'PENDENTES', rotulo: pendentes.dados ? `Pendentes (${pendentes.lista.length})` : 'Pendentes' }, { valor: 'RESOLVIDOS', rotulo: 'Resolvidos' }]} />
        {base.length > 0 && <Chips rotulo="Tipo de alerta" valor={tipo} onChange={setTipo} opcoes={opcoesTipo} />}
      </div>

      {fonte.erro && !fonte.dados && <section className="card p-0"><EstadoVazio erro={fonte.erro} onTentarNovamente={fonte.recarregar} /></section>}
      {fonte.carregando && !fonte.dados && (
        <div className="flex flex-col gap-3">{[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-card bg-white" />)}</div>
      )}
      {fonte.dados && lista.length === 0 && (
        <section className="card p-0">
          {situacao === 'PENDENTES'
            ? <EstadoVazio icone={PartyPopper} titulo="Nada pedindo atenção agora" descricao="Quando o estoque estiver acabando, uma despesa fugir da média ou a curva ABC mudar, o alerta aparece aqui e no sino." />
            : <EstadoVazio icone={CircleCheck} titulo="Nenhum alerta resolvido" descricao="Os alertas marcados como resolvidos ficam guardados aqui." />}
        </section>
      )}

      <div className="flex flex-col gap-3">
        {lista.map((a) => (
          <CardAlerta key={a.id} a={a} aberto={abertos.has(a.id)} destaque={destacado === a.id}
            onAlternar={() => alternar(a)} onResolver={() => resolver(a)} onReabrir={() => reabrir(a)} />
        ))}
      </div>
    </div>
  );
}
