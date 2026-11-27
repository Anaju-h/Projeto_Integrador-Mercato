package br.senai.fatesg.comercioagil.inteligencia;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Análise de tendência: média móvel simples das vendas diárias para estimar quando o estoque acaba.
 * dias_restantes = estoque_atual ÷ média_móvel. Alerta se dias_restantes < limite.
 */
public class RegraRiscoRuptura {

    /** vendasDiarias: unidades vendidas por dia, da mais antiga para a mais recente. */
    public record Entrada(int produtoId, String descricao, int estoqueAtual, List<Integer> vendasDiarias) {}

    private static final Locale PT_BR = Locale.forLanguageTag("pt-BR");
    private final int janela;
    private final double limiteDias;

    public RegraRiscoRuptura(int janela, double limiteDias) {
        this.janela = janela;
        this.limiteDias = limiteDias;
    }

    public List<Recomendacao> avaliar(List<Entrada> produtos) {
        List<Recomendacao> saida = new ArrayList<>();
        for (Entrada p : produtos) {
            double media = mediaMovel(p.vendasDiarias(), janela);
            if (media <= 0) continue;
            double dias = p.estoqueAtual() / media;
            if (dias >= limiteDias) continue;
            int n = p.vendasDiarias().size();
            saida.add(new Recomendacao(TipoAlerta.RISCO_RUPTURA, p.produtoId(),
                p.estoqueAtual() == 0 ? p.descricao() + " está sem estoque"
                    : p.descricao() + " pode acabar em " + Math.max(1, Math.round(dias)) + " dia(s)",
                "vendas dos últimos " + janela + " dias: " + p.vendasDiarias().subList(Math.max(0, n - janela), n)
                    + " · estoque " + p.estoqueAtual(),
                String.format(PT_BR, "média móvel de %d dias = %.1f un./dia · dias_restantes = estoque ÷ média", janela, media),
                String.format(PT_BR, "≈ %.1f dia(s): abaixo do limite de %.0f dias", dias, limiteDias)));
        }
        return saida;
    }

    static double mediaMovel(List<Integer> serie, int janela) {
        if (serie.isEmpty()) return 0;
        int ini = Math.max(0, serie.size() - janela);
        return serie.subList(ini, serie.size()).stream().mapToLong(Integer::longValue).sum() / (double) janela;
    }
}
