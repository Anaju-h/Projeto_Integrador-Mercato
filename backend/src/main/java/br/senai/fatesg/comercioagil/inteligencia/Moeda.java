package br.senai.fatesg.comercioagil.inteligencia;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.Locale;

/** Formata valores em reais no padrão brasileiro (R$ 1.234,56) para os textos dos alertas. */
final class Moeda {

    private static final Locale PT_BR = Locale.forLanguageTag("pt-BR");

    private Moeda() {}

    static String formatar(BigDecimal valor) {
        var formato = NumberFormat.getCurrencyInstance(PT_BR);
        return formato.format(valor).replace(' ', ' ');
    }
}
