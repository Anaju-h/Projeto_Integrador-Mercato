package br.senai.fatesg.comercioagil.comum.excecao;

import java.util.Map;

/** Violação de regra de negócio. A mensagem vai para o usuário: escreva em português claro. */
public class RegraNegocioException extends RuntimeException {
    private final Map<String, String> campos;

    public RegraNegocioException(String mensagem) {
        this(mensagem, Map.of());
    }

    public RegraNegocioException(String mensagem, Map<String, String> campos) {
        super(mensagem);
        this.campos = Map.copyOf(campos);
    }

    public Map<String, String> campos() { return campos; }
}
