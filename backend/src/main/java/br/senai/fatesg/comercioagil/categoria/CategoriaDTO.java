package br.senai.fatesg.comercioagil.categoria;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** DTOs de entrada e saída. Padrão do projeto: records, validação no Request. */
public final class CategoriaDTO {
    private CategoriaDTO() {}

    public record Request(
        @NotBlank(message = "Informe o nome da categoria.")
        @Size(max = 60, message = "Use até 60 caracteres.")
        String nome) {}

    public record Response(Integer id, String nome, Boolean ativo) {}
}
