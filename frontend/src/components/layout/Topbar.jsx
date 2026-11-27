import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Menu, Plus } from 'lucide-react';
import BuscaGlobal from './BuscaGlobal.jsx';
import SinoAlertas from './SinoAlertas.jsx';
import { localizar } from './navegacao.js';

/** Barra do topo flutuante e translúcida: caminho, busca (Ctrl/⌘ + K), alertas e Nova venda. */
export default function Topbar({ onAbrirMenu }) {
  const { pathname } = useLocation();
  const { grupo, rotulo, pai } = localizar(pathname);

  return (
    <header className="sticky top-4 z-20 flex h-[60px] items-center gap-3 rounded-[18px] border border-borda/90 bg-white/75 pl-4 pr-2.5 shadow-[0_1px_2px_rgba(40,30,20,.03)] backdrop-blur-md">
      <button type="button" onClick={onAbrirMenu} aria-label="Abrir menu" className="rounded p-1.5 text-apoio lg:hidden"><Menu size={20} /></button>

      <nav aria-label="Você está em" className="hidden flex-none items-center gap-1 whitespace-nowrap text-[13px] text-apoio-claro sm:flex">
        <span>{pai ? <Link to={pai.para} className="hover:text-tinta">{pai.rotulo}</Link> : grupo}</span>
        <ChevronRight size={14} />
        <span className="font-semibold text-tinta">{rotulo}</span>
      </nav>

      <BuscaGlobal />

      <div className="flex-1" />
      <SinoAlertas />
      <Link to="/vendas/nova" className="btn"><Plus size={16} strokeWidth={2.4} /><span className="hidden sm:inline">Nova venda</span></Link>
    </header>
  );
}
