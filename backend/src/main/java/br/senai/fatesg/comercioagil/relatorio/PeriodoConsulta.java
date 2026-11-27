package br.senai.fatesg.comercioagil.relatorio;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;

import br.senai.fatesg.comercioagil.comum.excecao.RegraNegocioException;

public record PeriodoConsulta(LocalDate inicio, LocalDate fim) {
    public static PeriodoConsulta ler(String inicio, String fim) {
        try {
            var primeiro = LocalDate.parse(inicio);
            var ultimo = LocalDate.parse(fim);
            if (primeiro.isAfter(ultimo) || primeiro.getYear() < 1000 || ultimo.getYear() > 9998) {
                throw new RegraNegocioException("Informe um período válido com início até a data final.");
            }
            return new PeriodoConsulta(primeiro, ultimo);
        } catch (DateTimeParseException e) {
            throw new RegraNegocioException("Informe as datas no formato AAAA-MM-DD.");
        }
    }

    public LocalDate fimExclusivo() {
        return fim.plusDays(1);
    }
}
