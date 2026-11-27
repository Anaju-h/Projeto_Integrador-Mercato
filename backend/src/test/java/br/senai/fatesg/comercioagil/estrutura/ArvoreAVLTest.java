package br.senai.fatesg.comercioagil.estrutura;

import static org.junit.jupiter.api.Assertions.*;

import java.util.List;
import java.util.stream.IntStream;

import org.junit.jupiter.api.Test;

class ArvoreAVLTest {

    @Test
    void mantemOrdemEBalanceamentoComInsercoesEmSequencia() {
        var arvore = new ArvoreAVL<Integer, String>();
        IntStream.rangeClosed(1, 1000).forEach(i -> arvore.inserir(i, "v" + i));
        assertEquals(1000, arvore.tamanho());
        assertTrue(arvore.altura() <= 15, "altura deveria ser O(log n), foi " + arvore.altura());
        assertEquals("v1", arvore.valoresEmOrdem().get(0));
        assertEquals("v1000", arvore.valoresEmOrdem().get(999));
    }

    @Test
    void buscaPorIntervaloERemocao() {
        var arvore = new ArvoreAVL<String, String>();
        List.of("pao de queijo", "pao de mel", "cafe", "bolo", "pao frances").forEach(s -> arvore.inserir(s, s));
        assertEquals(List.of("pao de mel", "pao de queijo", "pao frances"),
            arvore.intervalo("pao", "pao" + Character.MAX_VALUE));
        arvore.remover("pao de mel");
        assertFalse(arvore.contem("pao de mel"));
        assertEquals(4, arvore.tamanho());
    }

    @Test
    void alturaFicaNoMinimoTeoricoEBuscaVisitaPoucosNos() {
        var arvore = new ArvoreAVL<Integer, Integer>();
        IntStream.rangeClosed(1, 100_000).forEach(i -> arvore.inserir(i, i));
        // inserção em ordem crescente seria o pior caso de uma árvore binária comum (vira uma lista de altura 100.000)
        assertTrue(arvore.altura() <= ArvoreAVL.alturaMinima(100_000) + 1, "altura " + arvore.altura());
        assertTrue(arvore.rotacoes() > 0, "o balanceamento precisa de rotações");
        assertEquals(java.util.Optional.of(73_519), arvore.buscar(73_519));
        assertTrue(arvore.nosVisitadosNaUltimaConsulta() <= arvore.altura(), "busca visita no máximo a altura");
    }

    @Test
    void alturaMinimaTeorica() {
        assertEquals(0, ArvoreAVL.alturaMinima(0));
        assertEquals(1, ArvoreAVL.alturaMinima(1));
        assertEquals(6, ArvoreAVL.alturaMinima(34));
        assertEquals(17, ArvoreAVL.alturaMinima(100_000));
    }
}
