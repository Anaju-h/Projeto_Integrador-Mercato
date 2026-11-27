/** Perfis do sistema (tabela `perfil`) e o que cada um pode fazer. Espelha o SecurityConfig do back-end. */
export const PERFIS = {
  ADMINISTRADOR: { rotulo: 'Administrador', tom: 'vinho', descricao: 'Dono(a) ou gerente. Acesso total, incluindo painel, despesas, relatórios e usuários.' },
  OPERADOR: { rotulo: 'Operador', tom: 'info', descricao: 'Funcionário(a) do caixa. Registra vendas, consulta vendas, produtos e estoque e cadastra clientes. Não vê valores gerenciais.' },
};

export const PERMISSOES = [
  { grupo: 'Dia a dia', itens: [
    ['Registrar vendas', true, true],
    ['Dar desconto sem limite (o operador tem o limite das regras)', true, false],
    ['Consultar vendas (lista e detalhe)', true, true],
    ['Ver faturamento, totais e ticket médio', true, false],
    ['Exportar dados em CSV', true, false],
    ['Cancelar vendas', true, false],
    ['Ver o painel gerencial', true, false],
    ['Ver alertas de estoque', true, true],
    ['Ver alertas de despesa e curva ABC', true, false],
  ] },
  { grupo: 'Cadastros', itens: [
    ['Consultar produtos e estoque', true, true],
    ['Ver custos, fornecedores e valor do estoque', true, false],
    ['Movimentar estoque (entradas, perdas e ajustes)', true, false],
    ['Cadastrar e editar produtos, preços e categorias', true, false],
    ['Cadastrar e editar clientes', true, true],
    ['Inativar clientes', true, false],
    ['Ver dados pessoais completos dos clientes (LGPD)', true, false],
    ['Ver quanto cada cliente já comprou', true, false],
    ['Fornecedores', true, false],
  ] },
  { grupo: 'Financeiro e administração', itens: [
    ['Despesas', true, false],
    ['Relatórios', true, false],
    ['Usuários, regras e limites', true, false],
  ] },
];
