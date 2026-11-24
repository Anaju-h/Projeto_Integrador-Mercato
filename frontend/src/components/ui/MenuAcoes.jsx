import { useEffect, useState } from 'react';
import { Ellipsis } from 'lucide-react';

/**
 * Botão "…" da linha da tabela com um menu de ações.
 * acoes: [{ rotulo, icone, onClick, perigo }] (itens falsos são ignorados).
 */
export default function MenuAcoes({ rotulo, acoes }) {
  const [aberto, setAberto] = useState(false);
  const itens = acoes.filter(Boolean);

  useEffect(() => {
    if (!aberto) return undefined;
    const fechar = () => setAberto(false);
    const tecla = (e) => e.key === 'Escape' && setAberto(false);
    window.addEventListener('click', fechar);
    window.addEventListener('keydown', tecla);
    return () => { window.removeEventListener('click', fechar); window.removeEventListener('keydown', tecla); };
  }, [aberto]);

  if (!itens.length) return null;
  return (
    <div className="relative inline-block">
      <button type="button" aria-label={rotulo} aria-haspopup="menu" aria-expanded={aberto}
        onClick={(e) => { e.stopPropagation(); setAberto((a) => !a); }}
        className="rounded-lg p-1.5 text-apoio transition hover:bg-fundo hover:text-tinta"><Ellipsis size={17} /></button>
      {aberto && (
        <div className="absolute right-0 top-full z-20 mt-1 w-48 animate-surgir rounded-[14px] border border-borda bg-white p-1.5 text-left shadow-elevada" role="menu">
          {itens.map(({ rotulo: r, icone: Icone, onClick, perigo }) => (
            <button key={r} type="button" role="menuitem" onClick={onClick}
              className={`flex w-full items-center gap-2.5 rounded-[9px] px-3 py-2 text-left text-[13px] ${perigo ? 'text-erro hover:bg-erro-suave' : 'hover:bg-fundo'}`}>
              {Icone && <Icone size={15} />}{r}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
