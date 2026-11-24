import { BarChart3, Home, Package, Shield, ShoppingCart, Sparkles, Truck, Users, Wallet } from 'lucide-react';

/** Itens do menu. `admin: true` = só o perfil ADMINISTRADOR vê. */
export const GRUPOS = [
  {
    titulo: 'Menu',
    itens: [
      { para: '/painel', rotulo: 'Painel', icone: Home, admin: true },
      { para: '/vendas', rotulo: 'Vendas', icone: ShoppingCart },
      { para: '/produtos', rotulo: 'Produtos e estoque', icone: Package },
      { para: '/clientes', rotulo: 'Clientes', icone: Users },
      { para: '/fornecedores', rotulo: 'Fornecedores', icone: Truck, admin: true },
      { para: '/despesas', rotulo: 'Despesas', icone: Wallet, admin: true },
    ],
  },
  {
    titulo: 'Inteligência',
    itens: [
      { para: '/alertas', rotulo: 'Alertas', icone: Sparkles, contador: 'alertas' },
      { para: '/relatorios', rotulo: 'Relatórios', icone: BarChart3, admin: true },
    ],
  },
  {
    titulo: 'Administração',
    itens: [{ para: '/usuarios', rotulo: 'Usuários e perfis', icone: Shield, admin: true }],
  },
];

/** Grupo e rótulo da rota atual, para o caminho na barra do topo. */
export function localizar(caminho) {
  for (const g of GRUPOS) {
    const item = g.itens.find((i) => caminho === i.para || caminho.startsWith(`${i.para}/`));
    if (item) return { grupo: g.titulo, rotulo: caminho === '/vendas/nova' ? 'Nova venda' : item.rotulo, pai: caminho === '/vendas/nova' ? item : null };
  }
  return { grupo: 'Início', rotulo: '' };
}
