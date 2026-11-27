package br.senai.fatesg.comercioagil.inteligencia;

import static org.junit.jupiter.api.Assertions.*;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.Test;

class RegrasInteligentesTest {

    @Test
    void reposicaoSugereQuantidadeComJustificativa() {
        var r = new RegraReposicao(7).avaliar(List.of(
            new RegraReposicao.Entrada(1, "Café em grãos 500g", 3, 10, 2.4),
            new RegraReposicao.Entrada(2, "Água mineral 500ml", 60, 24, 8)));
        assertEquals(1, r.size());
        assertEquals("Comprar 24 unidades para cobrir 7 dias de venda.", r.get(0).resultado());   // ⌈2,4×7⌉ = 17 + 10 − 3
    }

    @Test
    void rupturaUsaMediaMovel() {
        var r = new RegraRiscoRuptura(7, 3).avaliar(List.of(
            new RegraRiscoRuptura.Entrada(2, "Leite integral 1L", 6, List.of(2, 3, 4, 3, 3, 4, 3))));
        assertEquals(1, r.size());                                                     // média 3,14 → 1,9 dia
    }

    @Test
    void despesaAcimaDoLimite() {
        var r = new RegraDespesaForaDoPadrao(new BigDecimal("25")).avaliar(List.of(
            new RegraDespesaForaDoPadrao.Entrada(2, "Energia", new BigDecimal("526"), new BigDecimal("390"), 3),
            new RegraDespesaForaDoPadrao.Entrada(1, "Aluguel", new BigDecimal("2200"), new BigDecimal("2200"), 3)));
        assertEquals(1, r.size());
        assertEquals("Energia 35% acima da média", r.get(0).titulo());
        assertEquals("Total do mês: R$ 526,00 · média dos 3 meses anteriores: R$ 390,00", r.get(0).dadosEntrada());
    }

    @Test
    void curvaAbcPeloAcumuladoAnterior() {
        var linhas = new ClassificacaoAbc(new BigDecimal("80"), new BigDecimal("95")).classificar(List.of(
            new ClassificacaoAbc.Entrada(1, "P1", new BigDecimal("700")),
            new ClassificacaoAbc.Entrada(2, "P2", new BigDecimal("150")),
            new ClassificacaoAbc.Entrada(3, "P3", new BigDecimal("100")),
            new ClassificacaoAbc.Entrada(4, "P4", new BigDecimal("50"))));
        // acumulado anterior: 0% → A, 70% → A, 85% → B, 95% → C
        assertEquals(List.of('A', 'A', 'B', 'C'), linhas.stream().map(ClassificacaoAbc.Linha::classe).toList());
    }
}
