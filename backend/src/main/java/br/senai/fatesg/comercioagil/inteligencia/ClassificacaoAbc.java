package br.senai.fatesg.comercioagil.inteligencia;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/**
 * Classificação ABC (princípio de Pareto) pelo valor vendido no período.
 * Ordena por valor decrescente e acumula o percentual. O item entra na classe em que
 * o percentual acumulado ANTERIOR a ele se encontra: A até 80%, B até 95%, C o restante.
 */
public class ClassificacaoAbc {

    public record Entrada(int produtoId, String descricao, BigDecimal valorVendido) {}

    public record Linha(int produtoId, String descricao, BigDecimal valor, BigDecimal percentual,
                        BigDecimal percentualAcumulado, char classe) {}

    private final BigDecimal limiteA;
    private final BigDecimal limiteB;

    public ClassificacaoAbc(BigDecimal limiteA, BigDecimal limiteB) {
        this.limiteA = limiteA;
        this.limiteB = limiteB;
    }

    public List<Linha> classificar(List<Entrada> produtos) {
        BigDecimal total = produtos.stream().map(Entrada::valorVendido).reduce(BigDecimal.ZERO, BigDecimal::add);
        List<Linha> linhas = new ArrayList<>();
        if (total.signum() == 0) return linhas;
        List<Entrada> ordenados = new ArrayList<>(produtos);
        ordenados.sort(Comparator.comparing(Entrada::valorVendido).reversed());
        BigDecimal acumulado = BigDecimal.ZERO;
        for (Entrada e : ordenados) {
            BigDecimal pct = e.valorVendido().multiply(BigDecimal.valueOf(100)).divide(total, 4, RoundingMode.HALF_UP);
            char classe = acumulado.compareTo(limiteA) < 0 ? 'A' : acumulado.compareTo(limiteB) < 0 ? 'B' : 'C';
            acumulado = acumulado.add(pct);
            linhas.add(new Linha(e.produtoId(), e.descricao(), e.valorVendido(),
                pct.setScale(2, RoundingMode.HALF_UP), acumulado.setScale(2, RoundingMode.HALF_UP), classe));
        }
        return linhas;
    }
}
