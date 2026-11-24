package br.senai.fatesg.comercioagil.fornecedor;

import java.math.BigDecimal;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class FornecedorDTO {
    private FornecedorDTO() {}

    public record Request(
        @NotBlank(message = "Informe a razão social.") @Size(max = 150) String razaoSocial,
        @NotBlank(message = "Informe o CNPJ.")
        @Pattern(regexp = "[0-9]{14}", message = "Informe o CNPJ com 14 dígitos.") String cnpj,
        @Size(max = 100) String contato,
        @Pattern(regexp = "[0-9]{10,11}", message = "Informe o telefone com DDD, usando 10 ou 11 dígitos.") String telefone,
        @Email(message = "Informe um e-mail válido.") @Size(max = 150) String email
    ) {}

    public record Response(Integer id, String razaoSocial, String cnpj, String contato, String telefone,
                           String email, long quantidadeProdutos, BigDecimal comprasNoMes) {}
}
