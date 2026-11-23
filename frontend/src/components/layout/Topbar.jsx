import { Link } from 'react-router-dom';
import { Bell, Plus, Search } from 'lucide-react';

export default function Topbar() {
  return (
    <header className="flex h-16 flex-none items-center gap-4 border-b border-borda bg-white px-8">
      <label className="flex w-full max-w-md items-center gap-2.5 rounded border border-borda bg-fundo px-3.5 py-2 text-apoio">
        <Search size={18} />
        <input className="w-full bg-transparent text-sm outline-none" placeholder="Buscar produtos, clientes, vendas…" aria-label="Buscar" />
      </label>
      <div className="flex-1" />
      <Link to="/alertas" className="rounded border border-borda p-2.5" aria-label="Alertas"><Bell size={19} /></Link>
      <Link to="/vendas/nova" className="btn"><Plus size={18} />Nova venda</Link>
    </header>
  );
}
