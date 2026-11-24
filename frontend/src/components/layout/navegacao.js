import { BarChart3, Home, Package, Shield, ShoppingCart, Truck, Users, Wallet } from 'lucide-react';

/** Itens do menu, agrupados por uso. `admin: true` = só o perfil ADMINISTRADOR vê. */
export const GRUPOS = [
  {
    titulo: 'Dia a dia',
    itens: [
      { para: '/painel', rotulo: 'Painel', icone: Home, admin: true },
      { para: '/vendas', rotulo: 'Vendas', icone: ShoppingCart },
    ],
  },
  {
    titulo: 'Cadastros',
    itens: [
      { para: '/produtos', rotulo: 'Produtos e estoque', icone: Package },
      { para: '/clientes', rotulo: 'Clientes', icone: Users },
      { para: '/fornecedores', rotulo: 'Fornecedores', icone: Truck, admin: true },
    ],
  },
  {
    titulo: 'Financeiro',
    itens: [
      { para: '/despesas', rotulo: 'Despesas', icone: Wallet, admin: true },
      { para: '/relatorios', rotulo: 'Relatórios', icone: BarChart3, admin: true },
    ],
  },
  {
    titulo: 'Administração',
    itens: [{ para: '/usuarios', rotulo: 'Usuários e perfis', icone: Shield, admin: true }],
  },
];

/** Rotas que não aparecem no menu, mas têm lugar no caminho da barra do topo. */
const FORA_DO_MENU = {
  '/alertas': { grupo: 'Dia a dia', rotulo: 'Alertas' },
  '/vendas/nova': { grupo: 'Vendas', rotulo: 'Nova venda', pai: { para: '/vendas', rotulo: 'Vendas' } },
};

/** Grupo e rótulo da rota atual, para o caminho na barra do topo. */
export function localizar(caminho) {
  if (FORA_DO_MENU[caminho]) return FORA_DO_MENU[caminho];
  for (const g of GRUPOS) {
    const item = g.itens.find((i) => caminho === i.para || caminho.startsWith(`${i.para}/`));
    if (item) return { grupo: g.titulo, rotulo: item.rotulo };
  }
  return { grupo: 'Início', rotulo: '' };
}
