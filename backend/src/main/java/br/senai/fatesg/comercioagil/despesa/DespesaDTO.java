package br.senai.fatesg.comercioagil.despesa;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import jakarta.validation.constraints.*;

public final class DespesaDTO {
    private DespesaDTO() {}

    public record Request(@NotBlank(message = "Descreva a despesa.") @Size(max = 150) String descricao,
                          @NotNull @Positive @Digits(integer = 8, fraction = 2) BigDecimal valor,
                          @NotNull LocalDate data, @NotNull @Positive Integer categoriaId,
                          @Positive Integer fornecedorId) {}

    public record Item(long id, LocalDate data, String descricao, BigDecimal valor, Integer categoriaId,
                       String categoria, Integer fornecedorId, String fornecedor) {}
    public record Categoria(Integer categoriaId, String categoria, BigDecimal valor, BigDecimal media, boolean foraDoPadrao) {}
    public record Mes(List<Item> itens, BigDecimal totalMesAnterior, List<Categoria> categorias) {}
}
