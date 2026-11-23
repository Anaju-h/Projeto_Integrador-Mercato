package br.senai.fatesg.comercioagil.comum.excecao;

/** Violação de regra de negócio. A mensagem vai para o usuário: escreva em português claro. */
public class RegraNegocioException extends RuntimeException {
    public RegraNegocioException(String mensagem) { super(mensagem); }
}
