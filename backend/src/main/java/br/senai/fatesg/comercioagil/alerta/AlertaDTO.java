package br.senai.fatesg.comercioagil.alerta;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import br.senai.fatesg.comercioagil.inteligencia.TipoAlerta;

public final class AlertaDTO {
    private AlertaDTO() {}

    public enum Status { ATIVO, VISTO, RESOLVIDO }
    public enum Referencia { PRODUTO, DESPESA, PERIODO }

    public record Resposta(long id, TipoAlerta tipo, Status status, String titulo, String dadosEntrada,
                          String regra, String resultado, Referencia referenciaTipo, Integer referenciaId,
                          String referenciaNome, LocalDateTime criadoEm) {}
    public record Mudanca(@NotEmpty List<@NotNull @Positive Long> ids, @NotNull Status status) {}
    public record Parametro(String chave, BigDecimal valor, String descricao) {}
    public record Alteracao(String chave, BigDecimal valor) {}
}
