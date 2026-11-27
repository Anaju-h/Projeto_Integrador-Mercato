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
                String.format(PT_BR, "estoque atual %d · mínimo %d · consumo médio %.1f un./dia",
                    p.estoqueAtual(), p.estoqueMinimo(), p.consumoMedioDiario()),
                "estoque_atual ≤ estoque_mínimo → sugerir ⌈consumo × " + diasCobertura + "⌉ + mínimo − atual",
                "comprar " + quantidadeSugerida(p) + " unidades (cobre " + diasCobertura + " dias)"));
        }
        return saida;
    }

    long quantidadeSugerida(Entrada p) {
        long consumoPeriodo = (long) Math.ceil(p.consumoMedioDiario() * diasCobertura);
        return Math.max(consumoPeriodo + p.estoqueMinimo() - p.estoqueAtual(), 1);
    }
}
