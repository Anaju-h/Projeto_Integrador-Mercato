package br.senai.fatesg.comercioagil.comum.excecao;

import java.time.LocalDateTime;
import java.util.Map;

/** Formato único de erro devolvido pela API. */
public record ErroResposta(int status, String mensagem, Map<String, String> campos, LocalDateTime momento) {
    public static ErroResposta de(int status, String mensagem) {
        return new ErroResposta(status, mensagem, Map.of(), LocalDateTime.now());
    }
}
