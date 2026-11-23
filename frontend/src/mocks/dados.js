/**
 * Dados de exemplo (fictícios) usados enquanto o back-end não existe.
 * Mesmo segmento e números do protótipo das telas (docs/identidade-visual/telas).
 */
export const usuarios = [
  { id: 1, nome: 'Marina Silva', email: 'admin@comercioagil.com.br', senha: 'admin123', perfil: 'ADMINISTRADOR', ativo: true },
  { id: 2, nome: 'João Pereira', email: 'operador@comercioagil.com.br', senha: 'operador123', perfil: 'OPERADOR', ativo: true },
];

export const categorias = [
  { id: 1, nome: 'Bebidas', ativo: true },
  { id: 2, nome: 'Salgados', ativo: true },
  { id: 3, nome: 'Doces', ativo: true },
  { id: 4, nome: 'Laticínios', ativo: true },
  { id: 5, nome: 'Mercearia', ativo: true },
];

export const produtos = [
  { id: 1, codigo: '1001', descricao: 'Café em grãos 500g', tipo: 'FISICO', categoriaId: 5, precoVenda: 38.9, estoqueAtual: 3, estoqueMinimo: 10, ativo: true },
  { id: 2, codigo: '1002', descricao: 'Leite integral 1L', tipo: 'FISICO', categoriaId: 4, precoVenda: 6.2, estoqueAtual: 6, estoqueMinimo: 12, ativo: true },
  { id: 3, codigo: '1003', descricao: 'Pão de queijo (un.)', tipo: 'FISICO', categoriaId: 2, precoVenda: 4.5, estoqueAtual: 82, estoqueMinimo: 30, ativo: true },
  { id: 4, codigo: '1004', descricao: 'Cappuccino médio', tipo: 'SERVICO', categoriaId: 1, precoVenda: 12, estoqueAtual: 0, estoqueMinimo: 0, ativo: true },
  { id: 5, codigo: '1005', descricao: 'Bolo de cenoura (fatia)', tipo: 'FISICO', categoriaId: 3, precoVenda: 9, estoqueAtual: 14, estoqueMinimo: 8, ativo: true },
  { id: 6, codigo: '1006', descricao: 'Pão de mel', tipo: 'FISICO', categoriaId: 3, precoVenda: 6.5, estoqueAtual: 24, estoqueMinimo: 10, ativo: true },
  { id: 7, codigo: '1007', descricao: 'Suco de laranja 300ml', tipo: 'FISICO', categoriaId: 1, precoVenda: 8, estoqueAtual: 19, estoqueMinimo: 10, ativo: true },
  { id: 8, codigo: '1008', descricao: 'Água mineral 500ml', tipo: 'FISICO', categoriaId: 1, precoVenda: 4, estoqueAtual: 60, estoqueMinimo: 24, ativo: true },
];

/** Faturamento diário dos últimos 7 dias (o último é hoje). */
export const faturamentoDiario = [820, 1100, 940, 1380, 1720, 2050, 1240];

export const maisVendidos = [
  { produtoId: 3, descricao: 'Pão de queijo (un.)', quantidade: 1240, valor: 5580, classe: 'A' },
  { produtoId: 4, descricao: 'Cappuccino médio', quantidade: 398, valor: 4776, classe: 'A' },
  { produtoId: 1, descricao: 'Café em grãos 500g', quantidade: 96, valor: 3734.4, classe: 'A' },
  { produtoId: 5, descricao: 'Bolo de cenoura (fatia)', quantidade: 212, valor: 1908, classe: 'B' },
  { produtoId: 7, descricao: 'Suco de laranja 300ml', quantidade: 184, valor: 1472, classe: 'B' },
];

export const alertas = [
  {
    id: 1, tipo: 'REPOSICAO', titulo: 'Repor Café em grãos 500g', status: 'ATIVO', atualizadoHa: 'há 2 min',
    dadosEntrada: 'estoque atual 3 · mínimo 10 · consumo médio 2,4 un./dia',
    regra: 'estoque_atual ≤ estoque_mínimo → sugerir ⌈consumo × 7⌉ + mínimo − atual',
    resultado: 'comprar 24 unidades (cobre 7 dias)',
  },
  {
    id: 2, tipo: 'RISCO_RUPTURA', titulo: 'Leite integral 1L pode acabar em 2 dias', status: 'ATIVO', atualizadoHa: 'há 2 min',
    dadosEntrada: 'vendas dos últimos 7 dias: 2, 3, 4, 3, 3, 4, 3 · estoque 6',
    regra: 'média móvel de 7 dias = 3,1 un./dia · dias_restantes = estoque ÷ média',
    resultado: '≈ 1,9 dia: abaixo do limite de 3 dias',
  },
  {
    id: 3, tipo: 'DESPESA_FORA_PADRAO', titulo: 'Energia 35% acima da média', status: 'ATIVO', atualizadoHa: 'há 1 h',
    dadosEntrada: 'energia em novembro: R$ 526,00 · média de ago–out: R$ 390,00',
    regra: 'sinalizar se valor > média × 1,25 (limite configurável)',
    resultado: '+35%: acima do limite de 25%',
  },
  {
    id: 4, tipo: 'CURVA_ABC', titulo: '3 produtos geram 72% do faturamento', status: 'ATIVO', atualizadoHa: 'há 1 h',
    dadosEntrada: 'faturamento por produto no período (148 produtos)',
    regra: 'ordenar por valor; A até 80% acumulado, B até 95%, C o restante',
    resultado: 'Classe A: Pão de queijo, Cappuccino, Café em grãos',
  },
];
