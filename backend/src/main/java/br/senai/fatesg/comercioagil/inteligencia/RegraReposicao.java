package br.senai.fatesg.comercioagil.inteligencia;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Alerta de reposição.
 * Regra: estoque_atual ≤ estoque_mínimo → repor.
 * Quantidade sugerida = ⌈consumo_médio_diário × dias_cobertura⌉ + estoque_mínimo − estoque_atual.
 */
public class RegraReposicao {

    public record Entrada(int produtoId, String descricao, int estoqueAtual, int estoqueMinimo, double consumoMedioDiario) {}

    private static final Locale PT_BR = Locale.forLanguageTag("pt-BR");
    private final int diasCobertura;

    public RegraReposicao(int diasCobertura) { this.diasCobertura = diasCobertura; }

    public List<Recomendacao> avaliar(List<Entrada> produtos) {
        List<Recomendacao> saida = new ArrayList<>();
        for (Entrada p : produtos) {
            if (p.estoqueAtual() > p.estoqueMinimo()) continue;
            saida.add(new Recomendacao(TipoAlerta.REPOSICAO, p.produtoId(),
                "Repor " + p.descricao(),
                String.format(PT_BR, "Estoque atual: %d un. · mínimo: %d un. · consumo médio de %.1f un. por dia",
                    p.estoqueAtual(), p.estoqueMinimo(), p.consumoMedioDiario()),
                "Alerta quando o estoque chega ao mínimo. Sugestão = consumo médio × " + diasCobertura
                    + " dias (arredondado para cima) + mínimo − estoque atual.",
                "Comprar " + quantidadeSugerida(p) + " unidades para cobrir " + diasCobertura + " dias de venda."));
        }
        return saida;
    }

    long quantidadeSugerida(Entrada p) {
        long consumoPeriodo = (long) Math.ceil(p.consumoMedioDiario() * diasCobertura);
        return Math.max(consumoPeriodo + p.estoqueMinimo() - p.estoqueAtual(), 1);
    }
}
