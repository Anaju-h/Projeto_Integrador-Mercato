import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, ChevronRight, Menu, Plus, Search } from 'lucide-react';
import { localizar } from './navegacao.js';

/** Barra do topo flutuante e translúcida. Ctrl/⌘ + K foca a busca. */
export default function Topbar({ onAbrirMenu }) {
  const { pathname } = useLocation();
  const { grupo, rotulo, pai } = localizar(pathname);
  const busca = useRef(null);

  useEffect(() => {
    const atalho = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        busca.current?.focus();
      }
    };
    window.addEventListener('keydown', atalho);
    return () => window.removeEventListener('keydown', atalho);
  }, []);

  return (
    <header className="sticky top-4 z-20 flex h-[60px] items-center gap-3 rounded-[18px] border border-borda/90 bg-white/75 pl-4 pr-2.5 shadow-[0_1px_2px_rgba(11,37,48,.03)] backdrop-blur-md">
      <button type="button" onClick={onAbrirMenu} aria-label="Abrir menu" className="rounded p-1.5 text-apoio lg:hidden"><Menu size={20} /></button>

      <nav aria-label="Você está em" className="hidden items-center gap-1 text-[13px] text-apoio-claro sm:flex">
        <span>{pai ? <Link to={pai.para} className="hover:text-tinta">{pai.rotulo}</Link> : grupo}</span>
        <ChevronRight size={14} />
        <span className="font-semibold text-tinta">{rotulo}</span>
      </nav>

      <label className="group ml-0 flex h-10 w-full max-w-[400px] cursor-text items-center gap-2.5 rounded-[12px] bg-[#EEF3F5] px-3.5 text-apoio-claro transition-all duration-200 focus-within:bg-white focus-within:shadow-[0_0_0_1px_#D5E0E6,0_4px_14px_rgba(11,37,48,.06)] hover:bg-[#E8EEF1] focus-within:hover:bg-white sm:ml-6">
        <Search size={16} className="flex-none transition-colors group-focus-within:text-petroleo" />
        <input
          ref={busca}
          type="search"
          className="w-full appearance-none border-0 bg-transparent p-0 text-[13px] text-tinta outline-none ring-0 placeholder:text-apoio-claro focus:outline-none focus:ring-0 focus-visible:ring-0 [&::-webkit-search-cancel-button]:hidden"
          placeholder="Buscar produtos, clientes, vendas…"
          aria-label="Buscar (atalho: Ctrl + K)"
        />
      </label>

      <div className="flex-1" />
      <Link to="/alertas" aria-label="Alertas" className="relative flex h-[38px] w-[38px] items-center justify-center rounded-[11px] border border-borda bg-white text-apoio transition hover:text-tinta">
        <Bell size={18} />
        <span className="absolute right-[9px] top-2 h-[7px] w-[7px] rounded-full bg-mel ring-2 ring-white" />
      </Link>
      <Link to="/vendas/nova" className="btn"><Plus size={16} strokeWidth={2.4} /><span className="hidden sm:inline">Nova venda</span></Link>
    </header>
  );
}
