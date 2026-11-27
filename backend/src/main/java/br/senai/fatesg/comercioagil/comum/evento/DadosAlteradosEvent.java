package br.senai.fatesg.comercioagil.comum.evento;

/**
 * Publicado sempre que vendas, estoque, produtos ou despesas mudam.
 * O motor de alertas e o catálogo (árvore AVL) escutam este evento e se recalculam.
 */
public record DadosAlteradosEvent(Origem origem) {
    public enum Origem { VENDA, ESTOQUE, PRODUTO, DESPESA, PARAMETRO }
}
