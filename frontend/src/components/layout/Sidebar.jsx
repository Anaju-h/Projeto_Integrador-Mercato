import { NavLink } from 'react-router-dom';
import { LogOut, X } from 'lucide-react';
import Logo from '../ui/Logo.jsx';
import { AUTENTICACAO_ATIVA, useAuth } from '../../contexts/AuthContext.jsx';
import { useApi } from '../../hooks.js';
import { GRUPOS } from './navegacao.js';

const classeItem = ({ isActive }) =>
  `flex h-10 items-center gap-3 rounded px-3 text-[13.5px] font-medium transition-colors ${
    isActive
      ? 'bg-garrafa text-white shadow-[0_6px_14px_rgba(31,61,54,.18)] [&_svg]:text-garrafa-claro'
      : 'text-[#3F4E49] hover:bg-[#F4F1EA] [&_svg]:text-apoio-claro'
  }`;

/** Menu flutuante: fixo à esquerda no desktop, gaveta no celular (`aberto`). */
export default function Sidebar({ aberto, onFechar }) {
  const { usuario, ehAdmin, sair } = useAuth();
  const alertas = useApi('/alertas');
  const contadores = { alertas: alertas.dados?.length || 0 };
  const iniciais = usuario?.nome?.split(' ').map((p) => p[0]).slice(0, 2).join('');

  return (
    <>
      <div
        onClick={onFechar}
        aria-hidden="true"
        className={`fixed inset-0 z-30 bg-tinta/20 backdrop-blur-sm transition-opacity lg:hidden ${aberto ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />
      <aside
        className={`fixed bottom-4 left-4 top-4 z-40 flex w-[248px] flex-col rounded-menu border border-borda bg-white px-3.5 pb-3.5 pt-5 shadow-suave transition-transform duration-300 lg:translate-x-0 ${aberto ? 'translate-x-0' : '-translate-x-[120%]'}`}
      >
        <div className="flex items-start justify-between px-2 pb-4">
          <Logo tamanho={16} />
          <button type="button" onClick={onFechar} aria-label="Fechar menu" className="rounded p-1 text-apoio lg:hidden"><X size={18} /></button>
        </div>

        <nav className="-mx-1 flex-1 overflow-y-auto px-1" aria-label="Principal">
          {GRUPOS.map((g) => {
            const itens = g.itens.filter((i) => !i.admin || ehAdmin);
            if (!itens.length) return null;
            return (
              <div key={g.titulo}>
                <p className="px-3 pb-1.5 pt-3.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-apoio-claro">{g.titulo}</p>
                <div className="flex flex-col gap-0.5">
                  {itens.map(({ para, rotulo, icone: Icone, contador }) => (
                    <NavLink key={para} to={para} className={classeItem} onClick={onFechar}>
                      <Icone size={18} />
                      {rotulo}
                      {contador && contadores[contador] > 0 && (
                        <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full border border-mel-borda bg-mel-suave px-1.5 text-[11px] font-bold text-mel-texto">
                          {contadores[contador]}
                        </span>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="mt-3 flex items-center gap-2.5 rounded-[14px] bg-fundo p-2.5">
          <div className="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-[10px] bg-vinho text-[12.5px] font-semibold text-white">{iniciais}</div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold">{usuario?.nome}</p>
            <p className="text-[11.5px] text-apoio-claro">{ehAdmin ? 'Administrador(a)' : 'Operador(a)'}</p>
          </div>
          {AUTENTICACAO_ATIVA && (
            <button type="button" onClick={sair} aria-label="Sair" className="rounded p-1.5 text-apoio-claro transition hover:bg-white hover:text-tinta"><LogOut size={17} /></button>
          )}
        </div>
      </aside>
    </>
  );
}
