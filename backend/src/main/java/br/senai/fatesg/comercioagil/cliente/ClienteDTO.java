package br.senai.fatesg.comercioagil.cliente;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonSetter;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

public final class ClienteDTO {
    private ClienteDTO() {}

    @Getter
    public static class Request {
        @Setter
        @NotBlank(message = "Informe o nome.")
        @Size(max = 100)
        private String nome;

        @Pattern(regexp = "[0-9]{11}", message = "Informe os 11 dígitos do CPF.")
        private String cpf;

        @Pattern(regexp = "[0-9]{10,11}", message = "Informe o telefone com DDD, usando 10 ou 11 dígitos.")
        private String telefone;

        @Email(message = "Informe um e-mail válido.")
        @Size(max = 150)
        private String email;

        @Setter
        private Boolean consentimento;

        @JsonIgnore private boolean cpfInformado;
        @JsonIgnore private boolean telefoneInformado;
        @JsonIgnore private boolean emailInformado;

        @JsonSetter
        public void setCpf(String cpf) {
            this.cpf = cpf;
            cpfInformado = true;
        }

        @JsonSetter
        public void setTelefone(String telefone) {
            this.telefone = telefone;
            telefoneInformado = true;
        }

        @JsonSetter
        public void setEmail(String email) {
            this.email = email;
            emailInformado = true;
        }
    }

    public record Response(Integer id, String nome, String cpf, String telefone, String email, boolean consentimento,
                           BigDecimal totalComprado, LocalDateTime ultimaCompra, BigDecimal valorAReceber) {}
}
