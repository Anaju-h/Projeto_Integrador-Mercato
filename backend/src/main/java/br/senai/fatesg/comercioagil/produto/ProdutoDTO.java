package br.senai.fatesg.comercioagil.produto;

import java.math.BigDecimal;
import jakarta.validation.constraints.*;

public final class ProdutoDTO {
    private ProdutoDTO() {}

    public record Request(
        @NotBlank(message = "Informe o código.") @Size(max = 20) String codigo,
        @NotBlank(message = "Informe a descrição.") @Size(max = 120) String descricao,
        @NotNull(message = "Informe o tipo.") Produto.Tipo tipo,
        @NotNull(message = "Selecione uma categoria.") @Positive Integer categoriaId,
        @Positive Integer fornecedorId,
        @NotNull @PositiveOrZero @Digits(integer = 8, fraction = 2) BigDecimal precoVenda,
        @NotNull @PositiveOrZero @Digits(integer = 8, fraction = 2) BigDecimal precoCusto,
        @NotNull @PositiveOrZero Integer estoqueMinimo
    ) {}

    public record Response(Integer id, String codigo, String descricao, Produto.Tipo tipo, Integer categoriaId,
                           String categoria, Integer fornecedorId, String fornecedor, BigDecimal precoVenda,
                           BigDecimal precoCusto, int estoqueAtual, int estoqueMinimo, boolean ativo) {}
}
