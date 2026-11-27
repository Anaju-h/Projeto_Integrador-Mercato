package br.senai.fatesg.comercioagil.alerta;

import java.math.BigDecimal;

public enum RegraParametro {
    MEDIA_MOVEL_DIAS(3, 60, 7),
    RUPTURA_DIAS_LIMITE(1, 30, 3),
    REPOSICAO_DIAS_COBERTURA(1, 90, 7),
    DESPESA_MESES_MEDIA(1, 12, 3),
    DESPESA_LIMITE_PERCENTUAL(5, 200, 25),
    ABC_LIMITE_A(50, 90, 80),
    ABC_LIMITE_B(60, 99, 95),
    DESCONTO_LIMITE_OPERADOR(0, 100, 10);

    private final int minimo;
    private final int maximo;
    private final int padrao;

    RegraParametro(int minimo, int maximo, int padrao) {
        this.minimo = minimo;
        this.maximo = maximo;
        this.padrao = padrao;
    }

    boolean aceita(BigDecimal valor) {
        return valor != null && valor.stripTrailingZeros().scale() <= 0
            && valor.compareTo(BigDecimal.valueOf(minimo)) >= 0 && valor.compareTo(BigDecimal.valueOf(maximo)) <= 0;
    }

    String mensagem() {
        return "Use um número inteiro entre " + minimo + " e " + maximo + ".";
    }

    public int ler(java.util.Map<String, BigDecimal> parametros) {
        BigDecimal valor = parametros.get(name());
        return aceita(valor) ? valor.intValueExact() : padrao;
    }
}
