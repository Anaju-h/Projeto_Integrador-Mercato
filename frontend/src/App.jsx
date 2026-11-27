import { Navigate, Route, Routes } from 'react-router-dom';
import { AUTENTICACAO_ATIVA, useAuth } from './contexts/AuthContext.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import Login from './pages/Login.jsx';
import Painel from './pages/Painel.jsx';
import Vendas from './pages/Vendas.jsx';
import NovaVenda from './pages/NovaVenda.jsx';
import Produtos from './pages/Produtos.jsx';
import Clientes from './pages/Clientes.jsx';
import Fornecedores from './pages/Fornecedores.jsx';
import Despesas from './pages/Despesas.jsx';
import Alertas from './pages/Alertas.jsx';
import Relatorios from './pages/Relatorios.jsx';
import Usuarios from './pages/Usuarios.jsx';
import NaoEncontrada from './pages/NaoEncontrada.jsx';

/** Bloqueia a rota se não houver sessão; com `perfil`, exige também o perfil. */
function Protegida({ children, perfil }) {
  const { usuario, carregando } = useAuth();
  if (carregando) return null;
  if (!usuario) return <Navigate to="/login" replace />;
  if (perfil && usuario.perfil !== perfil) return <Navigate to="/vendas" replace />;
  return children;
}

const ADMIN = 'ADMINISTRADOR';

/** Tela inicial de cada perfil: o administrador abre no Painel; o operador (caixa), na Nova venda. */
function Inicio() {
  const { ehAdmin } = useAuth();
  return <Navigate to={ehAdmin ? '/painel' : '/vendas/nova'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={AUTENTICACAO_ATIVA ? <Login /> : <Navigate to="/" replace />} />
      <Route element={<Protegida><AppLayout /></Protegida>}>
        <Route index element={<Inicio />} />
        <Route path="painel" element={<Protegida perfil={ADMIN}><Painel /></Protegida>} />
        <Route path="vendas" element={<Vendas />} />
        <Route path="vendas/nova" element={<NovaVenda />} />
        <Route path="produtos" element={<Produtos />} />
        <Route path="clientes" element={<Clientes />} />
        <Route path="fornecedores" element={<Protegida perfil={ADMIN}><Fornecedores /></Protegida>} />
        <Route path="despesas" element={<Protegida perfil={ADMIN}><Despesas /></Protegida>} />
        <Route path="alertas" element={<Alertas />} />
        <Route path="relatorios" element={<Protegida perfil={ADMIN}><Relatorios /></Protegida>} />
        <Route path="usuarios" element={<Protegida perfil={ADMIN}><Usuarios /></Protegida>} />
      </Route>
      <Route path="*" element={<NaoEncontrada />} />
    </Routes>
  );
}
