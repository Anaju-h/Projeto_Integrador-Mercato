import { Hammer } from 'lucide-react';
import CabecalhoPagina from './CabecalhoPagina.jsx';

/** Placeholder das páginas ainda não implementadas. Remova ao implementar a tela. */
export default function EmConstrucao({ eyebrow, titulo, descricao }) {
  return (
    <>
      <CabecalhoPagina eyebrow={eyebrow} titulo={titulo} />
      <div className="card flex items-center gap-4">
        <span className="flex h-11 w-11 flex-none items-center justify-center rounded-[12px] bg-fundo text-apoio"><Hammer size={20} /></span>
        <div>
          <p className="font-semibold">Tela em construção</p>
          <p className="mt-0.5 text-apoio">{descricao}</p>
          <p className="mt-1 text-xs text-apoio-claro">Protótipo em docs/identidade-visual</p>
        </div>
      </div>
    </>
  );
}
