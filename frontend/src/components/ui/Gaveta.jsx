import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/**
 * Painel lateral (drawer) para detalhes. Fecha com Esc, no X ou clicando fora.
 * Acessível: role="dialog", foco vai para o painel ao abrir e volta ao fechar.
 * Renderizado no <body> (portal): a animação de entrada da página usa transform,
 * que "prenderia" um elemento fixed dentro dela.
 */
export default function Gaveta({ aberta, titulo, subtitulo, onFechar, children, rodape }) {
  const id = useId();
  const painel = useRef(null);

  useEffect(() => {
    if (!aberta) return undefined;
    const anterior = document.activeElement;
    painel.current?.focus();
    const tecla = (e) => e.key === 'Escape' && onFechar();
    window.addEventListener('keydown', tecla);
    return () => {
      window.removeEventListener('keydown', tecla);
      anterior?.focus?.();
    };
  }, [aberta, onFechar]);

  return createPortal(
    // overflow-hidden: o painel fechado (fora da tela) não alarga a página
    // invisible com atraso: some depois da animação e sai da navegação por Tab
    <div className={`fixed inset-0 z-50 overflow-hidden transition-[visibility] ${aberta ? 'visible delay-0' : 'pointer-events-none invisible delay-300'}`} aria-hidden={!aberta}>
      <div onClick={onFechar} className={`absolute inset-0 bg-tinta/20 backdrop-blur-[2px] transition-opacity duration-300 ${aberta ? 'opacity-100' : 'opacity-0'}`} />
      <aside
        ref={painel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        tabIndex={-1}
        className={`absolute bottom-3 right-3 top-3 flex w-[min(440px,calc(100vw-24px))] flex-col rounded-menu border border-borda bg-white shadow-elevada outline-none transition-transform duration-300 ease-out ${aberta ? 'translate-x-0' : 'translate-x-[110%]'}`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-borda px-6 py-5">
          <div>
            <h2 id={id} className="text-xl">{titulo}</h2>
            {subtitulo && <p className="mt-1 text-[13px] text-apoio">{subtitulo}</p>}
          </div>
          <button type="button" onClick={onFechar} aria-label="Fechar" className="rounded-[10px] p-2 text-apoio transition hover:bg-fundo hover:text-tinta"><X size={18} /></button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {rodape && <footer className="border-t border-borda px-6 py-4">{rodape}</footer>}
      </aside>
    </div>,
    document.body,
  );
}
