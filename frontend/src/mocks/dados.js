/**
 * Dados de exemplo (fictícios) usados enquanto o back-end não existe.
 * Mesmo segmento e números do protótipo das telas (docs/identidade-visual/telas).
 */
export const usuarios = [
  { id: 1, nome: 'Ana Júlia', email: 'admin@comercioagil.com.br', senha: 'admin123', perfil: 'ADMINISTRADOR', ativo: true },
  { id: 2, nome: 'João Pereira', email: 'operador@comercioagil.com.br', senha: 'operador123', perfil: 'OPERADOR', ativo: true },
];

export const categorias = [
  { id: 1, nome: 'Queijos e frios', ativo: true },
  { id: 2, nome: 'Cafés e chás', ativo: true },
  { id: 3, nome: 'Azeites e conservas', ativo: true },
  { id: 4, nome: 'Vinhos', ativo: true },
  { id: 5, nome: 'Doces e geleias', ativo: true },
  { id: 6, nome: 'Padaria artesanal', ativo: true },
  { id: 7, nome: 'Serviços', ativo: true },
];

export const produtos = [
  { id: 1, codigo: '1001', descricao: 'Queijo Canastra meia-cura (kg)', tipo: 'FISICO', categoriaId: 1, precoVenda: 64.0, estoqueAtual: 4, estoqueMinimo: 6, ativo: true },
  { id: 2, codigo: '1002', descricao: 'Mel silvestre 300g', tipo: 'FISICO', categoriaId: 5, precoVenda: 32.0, estoqueAtual: 2, estoqueMinimo: 6, ativo: true },
  { id: 3, codigo: '1003', descricao: 'Café especial em grãos 250g', tipo: 'FISICO', categoriaId: 2, precoVenda: 30.0, estoqueAtual: 38, estoqueMinimo: 15, ativo: true },
  { id: 4, codigo: '1004', descricao: 'Azeite extravirgem português 500ml', tipo: 'FISICO', categoriaId: 3, precoVenda: 60.0, estoqueAtual: 21, estoqueMinimo: 10, ativo: true },
  { id: 5, codigo: '1005', descricao: 'Vinho tinto Malbec 750ml', tipo: 'FISICO', categoriaId: 4, precoVenda: 89.9, estoqueAtual: 17, estoqueMinimo: 8, ativo: true },
  { id: 6, codigo: '1006', descricao: 'Doce de leite artesanal 400g', tipo: 'FISICO', categoriaId: 5, precoVenda: 24.5, estoqueAtual: 26, estoqueMinimo: 10, ativo: true },
  { id: 7, codigo: '1007', descricao: 'Pão de fermentação natural', tipo: 'FISICO', categoriaId: 6, precoVenda: 22.0, estoqueAtual: 12, estoqueMinimo: 8, ativo: true },
  { id: 8, codigo: '1008', descricao: 'Presunto cru fatiado 100g', tipo: 'FISICO', categoriaId: 1, precoVenda: 28.9, estoqueAtual: 19, estoqueMinimo: 10, ativo: true },
  { id: 9, codigo: '1009', descricao: 'Montagem de cesta presente', tipo: 'SERVICO', categoriaId: 7, precoVenda: 25.0, estoqueAtual: 0, estoqueMinimo: 0, ativo: true },
];

/**
 * Série diária dos últimos 30 dias (o último item é hoje): faturamento (R$) e nº de vendas.
 * Os 7 últimos dias batem com o protótipo das telas.
 */
const FATURAMENTO_30 = [
  1320, 1480, 1190, 1610, 1840, 2390, 1050, 1240, 1520, 1660, 1390, 1910, 2480, 1130,
  1410, 1580, 1730, 1460, 2020, 2610, 1280, 2180, 2640, 3910, 1540, 1870, 2310, 1980, 2240, 1650,
];
const VENDAS_30 = [
  17, 19, 15, 20, 22, 27, 13, 16, 19, 20, 17, 22, 28, 14,
  18, 19, 21, 18, 24, 29, 16, 25, 30, 41, 19, 22, 26, 23, 25, 20,
];

const isoLocal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function serieDiaria(hoje = new Date()) {
  return FATURAMENTO_30.map((faturamento, i) => {
    const d = new Date(hoje);
    d.setDate(d.getDate() - (FATURAMENTO_30.length - 1 - i));
    return { data: isoLocal(d), faturamento, vendas: VENDAS_30[i] };
  });
}

export const maisVendidos = [
  { produtoId: 1, descricao: 'Queijo Canastra meia-cura (kg)', quantidade: 96, valor: 6120, percentual: 15.8, classe: 'A' },
  { produtoId: 3, descricao: 'Café especial em grãos 250g', quantidade: 146, valor: 4380, percentual: 11.3, classe: 'A' },
  { produtoId: 4, descricao: 'Azeite extravirgem português 500ml', quantidade: 66, valor: 3960, percentual: 10.2, classe: 'A' },
  { produtoId: 5, descricao: 'Vinho tinto Malbec 750ml', quantidade: 38, valor: 3416.2, percentual: 8.8, classe: 'B' },
  { produtoId: 2, descricao: 'Mel silvestre 300g', quantidade: 74, valor: 2368, percentual: 6.1, classe: 'B' },
];

export const alertas = [
  {
    id: 1, tipo: 'REPOSICAO', titulo: 'Repor Mel silvestre 300g', status: 'ATIVO', atualizadoHa: 'há 2 min',
    dadosEntrada: 'estoque atual 2 · mínimo 6 · consumo médio 2,3 un./dia',
    regra: 'estoque_atual ≤ estoque_mínimo → sugerir ⌈consumo × 7⌉ + mínimo − atual',
    resultado: 'comprar 21 unidades (cobre 7 dias)',
  },
  {
    id: 2, tipo: 'RISCO_RUPTURA', titulo: 'Queijo Canastra pode acabar em 2 dias', status: 'ATIVO', atualizadoHa: 'há 2 min',
    dadosEntrada: 'vendas dos últimos 7 dias (kg): 2, 1, 3, 2, 1, 2, 2 · estoque 4 kg',
    regra: 'média móvel de 7 dias = 1,9 kg/dia · dias_restantes = estoque ÷ média',
    resultado: '≈ 2,1 dias: abaixo do limite de 3 dias',
  },
  {
    id: 3, tipo: 'DESPESA_FORA_PADRAO', titulo: 'Energia 32% acima da média', status: 'ATIVO', atualizadoHa: 'há 1 h',
    dadosEntrada: 'energia em novembro (câmara fria): R$ 742,00 · média de ago–out: R$ 562,00',
    regra: 'sinalizar se valor > média × 1,25 (limite configurável)',
    resultado: '+32%: acima do limite de 25%',
  },
  {
    id: 4, tipo: 'CURVA_ABC', titulo: '3 produtos geram 37% do faturamento', status: 'ATIVO', atualizadoHa: 'há 1 h',
    dadosEntrada: 'faturamento por produto no período (164 produtos)',
    regra: 'ordenar por valor; A até 80% acumulado, B até 95%, C o restante',
    resultado: 'Destaques da classe A: Queijo Canastra, Café especial, Azeite português',
  },
];
