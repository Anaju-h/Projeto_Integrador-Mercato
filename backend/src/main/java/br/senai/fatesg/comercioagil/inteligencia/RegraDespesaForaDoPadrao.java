package br.senai.fatesg.comercioagil.inteligencia;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

/**
 * Detecção de variações: sinaliza a categoria de despesa cujo total do mês passa da
 * média histórica × (1 + limite%). O limite é configurável (tabela `parametro`).
 */
public class RegraDespesaForaDoPadrao {

    public record Entrada(int categoriaId, String categoria, BigDecimal totalMesAtual,
                          BigDecimal mediaHistorica, int mesesMedia) {}

    private final BigDecimal limitePercentual;

    public RegraDespesaForaDoPadrao(BigDecimal limitePercentual) { this.limitePercentual = limitePercentual; }

    public List<Recomendacao> avaliar(List<Entrada> categorias) {
        List<Recomendacao> saida = new ArrayList<>();
        BigDecimal fator = BigDecimal.ONE.add(limitePercentual.movePointLeft(2));
        for (Entrada c : categorias) {
            if (c.mediaHistorica().signum() <= 0) continue;            // sem histórico: nada a comparar
            if (c.totalMesAtual().compareTo(c.mediaHistorica().multiply(fator)) <= 0) continue;
            BigDecimal variacao = c.totalMesAtual().subtract(c.mediaHistorica())
                .multiply(BigDecimal.valueOf(100)).divide(c.mediaHistorica(), 0, RoundingMode.HALF_UP);
            saida.add(new Recomendacao(TipoAlerta.DESPESA_FORA_PADRAO, c.categoriaId(),
                c.categoria() + " " + variacao + "% acima da média",
                "mês atual: R$ " + c.totalMesAtual().setScale(2, RoundingMode.HALF_UP)
                    + " · média dos " + c.mesesMedia() + " meses anteriores: R$ " + c.mediaHistorica().setScale(2, RoundingMode.HALF_UP),
                "sinalizar se total > média × " + fator.stripTrailingZeros().toPlainString()
                    + " (limite de " + limitePercentual.stripTrailingZeros().toPlainString() + "%)",
                "+" + variacao + "%: acima do limite"));
        }
        return saida;
    }
}
