import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';

export default function AppLayout() {
  const [menuAberto, setMenuAberto] = useState(false);
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen">
      <Sidebar aberto={menuAberto} onFechar={() => setMenuAberto(false)} />
      <div className="px-4 lg:pl-[280px]">
        <Topbar onAbrirMenu={() => setMenuAberto(true)} />
        {/* key = refaz a animação de entrada ao trocar de página */}
        <main key={pathname} className="mx-auto flex w-full max-w-[1400px] animate-surgir flex-col gap-[18px] px-2 pb-10 pt-[26px]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
