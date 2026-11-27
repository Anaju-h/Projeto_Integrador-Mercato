import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import Flutuante from './Flutuante.jsx';

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const paraData = (s) => (s ? new Date(`${s}T12:00:00`) : null);
const br = (s) => (s ? s.split('-').reverse().join('/') : '');

/**
 * Campo de data do sistema (substitui o calendário do navegador).
 * valor e onChange usam "AAAA-MM-DD"; min/max limitam os dias que podem ser escolhidos.
 * Teclado no calendário: setas mudam o dia, PageUp/PageDown o mês, Enter escolhe, Esc fecha.
 */
export default function CampoData({ id, valor, onChange, min, max, erro, desabilitado, tamanho = 'md', placeholder = 'dd/mm/aaaa', className = '', ...aria }) {
  const gerado = useId();
  const idBase = id || gerado;
  const botao = useRef(null);
  const grade = useRef(null);
  const [aberto, setAberto] = useState(false);
  const [foco, setFoco] = useState(() => valor || iso(new Date()));
  const focoData = paraData(foco);
  const hoje = iso(new Date());

  useEffect(() => { if (aberto) { setFoco(valor || (max && hoje > max ? max : hoje)); } }, [aberto]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (aberto) grade.current?.querySelector(`[data-dia="${foco}"]`)?.focus(); }, [foco, aberto]);

  const permitido = (s) => (!min || s >= min) && (!max || s <= max);

  const dias = useMemo(() => {
    const ini = new Date(focoData.getFullYear(), focoData.getMonth(), 1);
    const inicioGrade = new Date(ini);
    inicioGrade.setDate(1 - ini.getDay());
    return Array.from({ length: 42 }, (_, i) => { const d = new Date(inicioGrade); d.setDate(d.getDate() + i); return d; });
  }, [focoData.getFullYear(), focoData.getMonth()]); // eslint-disable-line react-hooks/exhaustive-deps

  const moverDias = (n) => { const d = paraData(foco); d.setDate(d.getDate() + n); setFoco(iso(d)); };
  const moverMes = (n) => { const d = paraData(foco); const dia = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(dia, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); setFoco(iso(d)); };
  const escolher = (s) => { if (!permitido(s)) return; onChange(s); setAberto(false); botao.current?.focus(); };

  const tecla = (e) => {
    const mapa = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (mapa[e.key]) { e.preventDefault(); moverDias(mapa[e.key]); }
    if (e.key === 'PageUp') { e.preventDefault(); moverMes(-1); }
    if (e.key === 'PageDown') { e.preventDefault(); moverMes(1); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); escolher(foco); }
  };

  const altura = tamanho === 'sm' ? 'h-9 text-[13px]' : 'h-[42px] text-sm';
  const botaoMes = 'flex h-8 w-8 items-center justify-center rounded-[9px] text-apoio hover:bg-fundo hover:text-tinta';
  return (
    <>
      <button ref={botao} id={idBase} type="button" disabled={desabilitado} onClick={() => setAberto((a) => !a)}
        aria-haspopup="dialog" aria-expanded={aberto} aria-invalid={Boolean(erro)} {...aria}
        className={`flex w-full items-center gap-2 rounded border bg-white px-3.5 text-left outline-none transition ${altura}
          ${erro ? 'border-erro' : aberto ? 'border-cobre ring-4 ring-cobre/15' : 'border-borda-forte hover:border-[#C7BFAE]'}
          focus-visible:border-cobre focus-visible:ring-4 focus-visible:ring-cobre/15 disabled:cursor-not-allowed disabled:bg-fundo ${className}`}>
        <CalendarDays size={16} className="flex-none text-apoio" />
        <span className={`numero flex-1 font-medium ${valor ? 'text-tinta' : 'font-normal text-apoio-claro'}`}>{valor ? br(valor) : placeholder}</span>
      </button>

      <Flutuante ancora={botao} aberto={aberto} onFechar={() => setAberto(false)} largura={292} alturaIdeal={360} rotulo="Calendário">
        <div className="p-3" role="dialog" aria-label="Escolher data">
          <div className="mb-2 flex items-center justify-between">
            <button type="button" className={botaoMes} onClick={() => moverMes(-1)} aria-label="Mês anterior"><ChevronLeft size={17} /></button>
            <p className="font-titulo text-[15px] font-semibold" aria-live="polite">{MESES[focoData.getMonth()]} {focoData.getFullYear()}</p>
            <button type="button" className={botaoMes} onClick={() => moverMes(1)} aria-label="Próximo mês"><ChevronRight size={17} /></button>
          </div>
          <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-apoio-claro">
            {SEMANA.map((s, i) => <span key={i} className="py-1">{s}</span>)}
          </div>
          <div ref={grade} role="grid" className="grid grid-cols-7 gap-0.5" onKeyDown={tecla}>
            {dias.map((d) => {
              const s = iso(d);
              const doMes = d.getMonth() === focoData.getMonth();
              const sel = s === valor;
              const ok = permitido(s);
              return (
                <button key={s} type="button" data-dia={s} tabIndex={s === foco ? 0 : -1} disabled={!ok}
                  onClick={() => escolher(s)} aria-label={br(s)} aria-pressed={sel}
                  className={`numero h-9 rounded-[9px] text-[13px] font-medium transition
                    ${sel ? 'bg-garrafa text-white' : s === hoje ? 'text-cobre ring-1 ring-inset ring-cobre/50' : doMes ? 'text-tinta' : 'text-apoio-claro/70'}
                    ${ok && !sel ? 'hover:bg-fundo' : ''} disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobre`}>
                  {d.getDate()}
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between border-t border-borda pt-2">
            <button type="button" className="rounded-lg px-2 py-1 text-xs font-semibold text-apoio hover:bg-fundo hover:text-tinta" onClick={() => { setAberto(false); botao.current?.focus(); }}>Fechar</button>
            {permitido(hoje) && <button type="button" className="rounded-lg px-2 py-1 text-xs font-semibold text-vinho hover:bg-fundo" onClick={() => escolher(hoje)}>Hoje</button>}
          </div>
        </div>
      </Flutuante>
    </>
  );
}
