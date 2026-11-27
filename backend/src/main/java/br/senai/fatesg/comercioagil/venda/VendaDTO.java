package br.senai.fatesg.comercioagil.venda;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

public final class VendaDTO {
    private VendaDTO() {}

    public enum Pagamento { DINHEIRO, PIX, CARTAO_DEBITO, CARTAO_CREDITO,
        /** Só para exibir vendas antigas: o caixa não aceita mais venda a prazo. */
        FIADO }
    public enum Status { CONCLUIDA, A_RECEBER, CANCELADA }

    public record ItemRequest(@NotNull @Positive Integer produtoId, @NotNull @Positive Integer quantidade) {}
    public record Request(@Positive Integer clienteId, @NotNull Pagamento formaPagamento,
                          @PositiveOrZero @Digits(integer = 8, fraction = 2) BigDecimal desconto,
                          @NotEmpty List<@NotNull @Valid ItemRequest> itens) {}

    public record Linha(long id, LocalDateTime dataHora, String cliente, long quantidadeItens,
                        Pagamento formaPagamento, BigDecimal total, Status status) {}
    public record Exportacao(long id, LocalDateTime dataHora, String cliente, String operador, Pagamento formaPagamento,
                             long quantidadeItens, BigDecimal desconto, BigDecimal total, Status status) {}
    /** Regras que o caixa precisa conhecer. `descontoMaximoPercentual` é null para o administrador (sem limite). */
    public record Regras(Integer descontoMaximoPercentual) {}
    public record Item(int produtoId, String descricao, int quantidade, BigDecimal precoUnitario, BigDecimal subtotal) {}
    public record Detalhe(long id, LocalDateTime dataHora, String cliente, String usuario,
                          Pagamento formaPagamento, Status status, BigDecimal desconto,
                          BigDecimal total, List<Item> itens) {}
    public record Indicador(BigDecimal valor, long quantidade) {}
    public record Canceladas(long quantidade) {}
    public record Resumo(Indicador hoje, Indicador semana, Indicador aReceber, Canceladas canceladas) {}
    public record Pagina(List<Linha> itens, long pagina, long paginas, long total,
                         BigDecimal totalFiltrado, Resumo resumo) {}
}
