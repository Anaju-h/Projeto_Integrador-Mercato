package br.senai.fatesg.comercioagil.estoque;

import java.time.LocalDateTime;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public final class EstoqueDTO {
    private EstoqueDTO() {}

    public enum Tipo { ENTRADA, SAIDA }

    public record Request(
        @NotNull @Positive Integer produtoId,
        @NotNull Tipo tipo,
        @NotNull @Positive Integer quantidade,
        @NotBlank @Size(max = 120) String motivo
    ) {}

    public record Movimentacao(long id, Tipo tipo, int quantidade, String motivo,
                               Long vendaId, String usuario, LocalDateTime criadoEm) {}
}
