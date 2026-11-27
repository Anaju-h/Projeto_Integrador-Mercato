package br.senai.fatesg.comercioagil.relatorio;

import java.math.BigDecimal;
import java.util.List;

import br.senai.fatesg.comercioagil.comum.excecao.RegraNegocioException;

public final class RelatorioDTO {
    private RelatorioDTO() {}

    public enum Agrupamento {
        DIA("DATE_FORMAT(v.data_hora, '%Y-%m-%d')"),
        SEMANA("DATE_FORMAT(SUBDATE(DATE(v.data_hora), WEEKDAY(v.data_hora)), '%Y-%m-%d')"),
        MES("DATE_FORMAT(v.data_hora, '%Y-%m')");

        private final String expressao;

        Agrupamento(String expressao) { this.expressao = expressao; }

        public String expressao() { return expressao; }

        public static Agrupamento ler(String valor) {
            try {
                return valueOf(valor);
            } catch (IllegalArgumentException e) {
                throw new RegraNegocioException("Agrupe as vendas por DIA, SEMANA ou MES.");
            }
        }
    }

    public record Venda(String periodo, long vendas, BigDecimal faturamento, BigDecimal descontos, long canceladas) {}
    public record Pagamento(String formaPagamento, long vendas, BigDecimal valor) {}
    public record Vendas(List<Venda> linhas, List<Pagamento> porFormaPagamento) {}
    public record Abc(int produtoId, String codigo, String descricao, String categoria,
                      long quantidade, BigDecimal valor, BigDecimal percentual, BigDecimal acumulado, char classe) {}
    public record Despesa(String categoria, long lancamentos, BigDecimal total, BigDecimal percentual) {}
    public record Resultado(String mes, BigDecimal faturamento, BigDecimal custoMercadoria, BigDecimal despesas) {}
}
