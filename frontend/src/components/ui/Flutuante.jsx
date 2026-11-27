import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const MARGEM = 12;   // distância mínima da borda da tela
const ESPACO = 6;    // distância entre o campo e a janela

/**
 * Janela flutuante presa a um campo (listas de seleção, calendário).
 * Abre logo abaixo do campo; só abre para cima quando não cabe embaixo e há mais
 * espaço em cima. A altura máxima respeita o espaço da tela, então nunca encosta na borda.
 * Renderiza no <body> (fica acima de gavetas e janelas de confirmação).
 */
export default function Flutuante({ ancora, aberto, onFechar, largura, alturaIdeal = 320, children, rotulo }) {
  const caixa = useRef(null);
  const [pos, setPos] = useState(null);

  const calcular = useCallback(() => {
    const el = ancora.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = Math.min(Math.max(largura || r.width, r.width), vw - MARGEM * 2);
    const abaixo = vh - r.bottom - ESPACO - MARGEM;
    const acima = r.top - ESPACO - MARGEM;
    const paraCima = abaixo < Math.min(alturaIdeal, 200) && acima > abaixo;
    const maxH = Math.max(120, Math.min(alturaIdeal, paraCima ? acima : abaixo));
    const left = Math.min(Math.max(MARGEM, r.left), vw - w - MARGEM);
    setPos(paraCima
      ? { left, width: w, bottom: vh - r.top + ESPACO, maxHeight: maxH, origem: 'bottom' }
      : { left, width: w, top: r.bottom + ESPACO, maxHeight: maxH, origem: 'top' });
  }, [ancora, largura, alturaIdeal]);

  useLayoutEffect(() => { if (aberto) calcular(); }, [aberto, calcular]);

  useEffect(() => {
    if (!aberto) return undefined;
    const fora = (e) => {
      if (caixa.current?.contains(e.target) || ancora.current?.contains(e.target)) return;
      onFechar();
    };
    const tecla = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onFechar(); ancora.current?.focus(); } };
    window.addEventListener('resize', calcular);
    window.addEventListener('scroll', calcular, true);
    document.addEventListener('mousedown', fora);
    document.addEventListener('keydown', tecla, true);
    return () => {
      window.removeEventListener('resize', calcular);
      window.removeEventListener('scroll', calcular, true);
      document.removeEventListener('mousedown', fora);
      document.removeEventListener('keydown', tecla, true);
    };
  }, [aberto, calcular, onFechar, ancora]);

  if (!aberto || !pos) return null;
  const { origem, ...estilo } = pos;
  return createPortal(
    <div ref={caixa} role="presentation" aria-label={rotulo} style={{ position: 'fixed', ...estilo }}
      className={`z-[80] flex flex-col overflow-hidden rounded-[14px] border border-borda bg-white shadow-elevada ${origem === 'top' ? 'animate-surgir' : ''}`}>
      {children}
    </div>,
    document.body,
  );
}
