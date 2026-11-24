/** Situação do estoque de um produto (serviços não têm estoque). */
export function situacaoEstoque(p) {
  if (p.tipo === 'SERVICO') return 'SERVICO';
  if (p.estoqueAtual <= 0) return 'ESGOTADO';
  if (p.estoqueAtual <= p.estoqueMinimo) return 'BAIXO';
  return 'NORMAL';
}
