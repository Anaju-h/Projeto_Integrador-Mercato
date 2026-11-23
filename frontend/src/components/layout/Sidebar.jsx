import { NavLink } from 'react-router-dom';
import { BarChart3, Home, LogOut, Package, Shield, ShoppingCart, Sparkles, Truck, Users, Wallet } from 'lucide-react';
import Logo from '../ui/Logo.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';

const MENU = [
  { para: '/painel', rotulo: 'Painel', icone: Home, admin: true },
  { para: '/vendas', rotulo: 'Vendas', icone: ShoppingCart },
  { para: '/produtos', rotulo: 'Produtos e estoque', icone: Package },
  { para: '/clientes', rotulo: 'Clientes', icone: Users },
  { para: '/fornecedores', rotulo: 'Fornecedores', icone: Truck, admin: true },
  { para: '/despesas', rotulo: 'Despesas', icone: Wallet, admin: true },
  { para: '/alertas', rotulo: 'Alertas', icone: Sparkles },
  { para: '/relatorios', rotulo: 'Relatórios', icone: BarChart3, admin: true },
];

const classeItem = ({ isActive }) =>
  `flex items-center gap-3 rounded px-3 py-2.5 font-medium ${isActive ? 'bg-marinho-claro text-white' : 'text-cyan-100/80 hover:bg-white/5'}`;

export default function Sidebar() {
  const { usuario, ehAdmin, sair } = useAuth();
  return (
    <aside className="flex w-60 flex-none flex-col gap-1 bg-marinho px-4 py-5">
      <div className="mb-6 px-2"><Logo escuro subtitulo tamanho={19} /></div>
      <p className="px-3 text-[11px] font-semibold tracking-widest text-cyan-100/50">MENU</p>
      {MENU.filter((m) => !m.admin || ehAdmin).map(({ para, rotulo, icone: Icone }) => (
        <NavLink key={para} to={para} className={classeItem}><Icone size={19} />{rotulo}</NavLink>
      ))}
      {ehAdmin && (
        <>
          <p className="mt-4 px-3 text-[11px] font-semibold tracking-widest text-cyan-100/50">ADMINISTRAÇÃO</p>
          <NavLink to="/usuarios" className={classeItem}><Shield size={19} />Usuários e perfis</NavLink>
        </>
      )}
      <div className="mt-auto flex items-center gap-3 border-t border-white/10 px-2 pt-4 text-cyan-100/80">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-100 text-sm font-bold text-marinho">
          {usuario?.nome?.split(' ').map((p) => p[0]).slice(0, 2).join('')}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-white">{usuario?.nome}</p>
          <p className="text-xs">{ehAdmin ? 'Administrador' : 'Operador'}</p>
        </div>
        <button type="button" onClick={sair} aria-label="Sair" className="rounded p-1 hover:bg-white/10"><LogOut size={18} /></button>
      </div>
    </aside>
  );
}
