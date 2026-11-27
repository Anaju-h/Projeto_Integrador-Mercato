import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import Flutuante from './Flutuante.jsx';
import { semAcento } from '../../utils/texto.js';

/**
 * Lista de seleção do sistema (substitui o <select> do navegador).
 * opcoes: [{ valor, rotulo, detalhe?, desabilitado? }]. `valor` é sempre string ('' = nenhum).
 * Com muitas opções (ou `busca`), mostra um campo para filtrar. Teclado: ↑ ↓ Enter Esc e digitar.
 * tamanho: 'md' (formulários) ou 'sm' (barras de filtro).
 */
export default function Seletor({
  id, valor, onChange, opcoes, placeholder = 'Selecione…', busca, erro, desabilitado,
  tamanho = 'md', className = '', vazio = 'Nenhuma opção', larguraLista, ...aria
}) {
  const gerado = useId();
  const idBase = id || gerado;
  const botao = useRef(null);
  const campoBusca = useRef(null);
  const lista = useRef(null);
  const [aberto, setAberto] = useState(false);
  const [termo, setTermo] = useState('');
  const [ativo, setAtivo] = useState(0);
  const comBusca = busca ?? opcoes.length > 8;

  const atual = opcoes.find((o) => String(o.valor) === String(valor ?? ''));
  const filtradas = useMemo(() => {
    const t = semAcento(termo.trim());
    return t ? opcoes.filter((o) => semAcento(`${o.rotulo} ${o.detalhe || ''}`).includes(t)) : opcoes;
  }, [opcoes, termo]);

  const abrir = () => {
    if (desabilitado) return;
    setTermo('');
    const i = opcoes.findIndex((o) => String(o.valor) === String(valor ?? ''));
    setAtivo(i >= 0 ? i : 0);
    setAberto(true);
  };
  const fechar = () => setAberto(false);
  const escolher = (o) => {
    if (!o || o.desabilitado) return;
    onChange(String(o.valor));
    setAberto(false);
    botao.current?.focus();
  };

  useEffect(() => { if (aberto && comBusca) setTimeout(() => campoBusca.current?.focus(), 0); }, [aberto, comBusca]);
  useEffect(() => {
    if (!aberto) return;
    lista.current?.querySelector(`[data-indice="${ativo}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [ativo, aberto]);

  const mover = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!aberto) abrir(); else setAtivo((i) => Math.min(i + 1, filtradas.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAtivo((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter' || (e.key === ' ' && !comBusca && aberto)) { e.preventDefault(); if (aberto) escolher(filtradas[ativo]); else abrir(); }
    else if (e.key === 'Tab') setAberto(false);
    else if (!aberto && e.key === ' ') { e.preventDefault(); abrir(); }
  };

  const altura = tamanho === 'sm' ? 'h-9 text-[13px]' : 'h-[42px] text-sm';
  return (
    <>
      <button
        ref={botao} id={idBase} type="button" disabled={desabilitado}
        onClick={() => (aberto ? fechar() : abrir())} onKeyDown={mover}
        aria-haspopup="listbox" aria-expanded={aberto} aria-controls={`${idBase}-lista`} aria-invalid={Boolean(erro)} {...aria}
        className={`flex w-full items-center gap-2 rounded border bg-white px-3.5 text-left outline-none transition ${altura}
          ${erro ? 'border-erro' : aberto ? 'border-cobre ring-4 ring-cobre/15' : 'border-borda-forte hover:border-[#C7BFAE]'}
          focus-visible:border-cobre focus-visible:ring-4 focus-visible:ring-cobre/15 disabled:cursor-not-allowed disabled:bg-fundo disabled:text-apoio-claro ${className}`}
      >
        <span className={`min-w-0 flex-1 truncate ${atual && atual.valor !== '' ? 'text-tinta' : 'text-apoio-claro'}`}>
          {atual ? atual.rotulo : placeholder}
        </span>
        <ChevronDown size={16} className={`flex-none text-apoio transition-transform ${aberto ? 'rotate-180' : ''}`} />
      </button>

      <Flutuante ancora={botao} aberto={aberto} onFechar={fechar} largura={larguraLista} rotulo={aria['aria-label']}>
        {comBusca && (
          <div className="flex flex-none items-center gap-2 border-b border-borda px-3">
            <Search size={15} className="flex-none text-apoio-claro" />
            <input ref={campoBusca} value={termo} onChange={(e) => { setTermo(e.target.value); setAtivo(0); }} onKeyDown={mover}
              placeholder="Buscar…" aria-label="Filtrar opções" autoComplete="off"
              className="h-10 w-full border-0 bg-transparent p-0 text-[13.5px] outline-none placeholder:text-apoio-claro focus:ring-0" />
          </div>
        )}
        <ul ref={lista} id={`${idBase}-lista`} role="listbox" aria-labelledby={idBase} className="min-h-0 flex-1 overflow-y-auto p-1.5">
          {filtradas.length === 0 && <li className="px-3 py-3 text-sm text-apoio">{termo ? `Nada encontrado para “${termo}”` : vazio}</li>}
          {filtradas.map((o, i) => {
            const marcado = String(o.valor) === String(valor ?? '');
            return (
              <li key={o.valor} role="option" aria-selected={marcado} aria-disabled={o.desabilitado} data-indice={i}
                onMouseEnter={() => setAtivo(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => escolher(o)}
                className={`flex cursor-pointer items-center gap-2.5 rounded-[10px] px-3 py-2 text-[13.5px] transition-colors
                  ${o.desabilitado ? 'cursor-not-allowed opacity-45' : i === ativo ? 'bg-fundo' : ''} ${marcado ? 'font-semibold text-garrafa' : 'text-tinta'}`}>
                <span className="min-w-0 flex-1">
                  <span className={`block truncate ${o.valor === '' ? 'text-apoio' : ''}`}>{o.rotulo}</span>
                  {o.detalhe && <span className="block truncate text-xs font-normal text-apoio-claro">{o.detalhe}</span>}
                </span>
                {marcado && <Check size={15} className="flex-none text-garrafa" />}
              </li>
            );
          })}
        </ul>
      </Flutuante>
    </>
  );
}
