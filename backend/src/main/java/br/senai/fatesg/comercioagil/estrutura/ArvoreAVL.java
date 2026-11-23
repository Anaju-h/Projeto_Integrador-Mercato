package br.senai.fatesg.comercioagil.estrutura;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Árvore AVL genérica (árvore binária de busca auto-balanceada), implementação própria
 * para a UC Estrutura de Dados II (não usa TreeMap).
 *
 * Os dados vindos do banco são carregados nela antes de serem usados pelo sistema
 * (ex.: catálogo de produtos para a busca da tela de Nova venda).
 * Altura O(log n): inserção, remoção e busca em O(log n); intervalo em O(log n + k).
 */
public class ArvoreAVL<K extends Comparable<K>, V> {

    private static final class No<K, V> {
        K chave;
        V valor;
        int altura = 1;
        No<K, V> esq, dir;
        No(K chave, V valor) { this.chave = chave; this.valor = valor; }
    }

    private No<K, V> raiz;
    private int tamanho;

    public int tamanho()   { return tamanho; }
    public boolean vazia() { return tamanho == 0; }
    public int altura()    { return altura(raiz); }

    /** Insere ou substitui o valor da chave. */
    public void inserir(K chave, V valor) {
        if (chave == null) throw new IllegalArgumentException("Chave nula");
        raiz = inserir(raiz, chave, valor);
    }

    public Optional<V> buscar(K chave) {
        No<K, V> n = raiz;
        while (n != null) {
            int c = chave.compareTo(n.chave);
            if (c == 0) return Optional.of(n.valor);
            n = c < 0 ? n.esq : n.dir;
        }
        return Optional.empty();
    }

    public boolean contem(K chave) { return buscar(chave).isPresent(); }

    public void remover(K chave) { raiz = remover(raiz, chave); }

    /** Percurso em ordem: valores ordenados pela chave. */
    public List<V> valoresEmOrdem() {
        List<V> lista = new ArrayList<>(tamanho);
        emOrdem(raiz, lista);
        return lista;
    }

    /** Valores com chave no intervalo [min, max], em ordem. Visita só os ramos necessários. */
    public List<V> intervalo(K min, K max) {
        List<V> lista = new ArrayList<>();
        intervalo(raiz, min, max, lista);
        return lista;
    }

    // ------------------------------------------------------------------ internos

    private No<K, V> inserir(No<K, V> n, K chave, V valor) {
        if (n == null) { tamanho++; return new No<>(chave, valor); }
        int c = chave.compareTo(n.chave);
        if (c < 0)      n.esq = inserir(n.esq, chave, valor);
        else if (c > 0) n.dir = inserir(n.dir, chave, valor);
        else { n.valor = valor; return n; }
        return balancear(n);
    }

    private No<K, V> remover(No<K, V> n, K chave) {
        if (n == null) return null;
        int c = chave.compareTo(n.chave);
        if (c < 0)      n.esq = remover(n.esq, chave);
        else if (c > 0) n.dir = remover(n.dir, chave);
        else {
            if (n.esq == null || n.dir == null) {
                tamanho--;
                return n.esq != null ? n.esq : n.dir;
            }
            No<K, V> sucessor = n.dir;
            while (sucessor.esq != null) sucessor = sucessor.esq;
            n.chave = sucessor.chave;
            n.valor = sucessor.valor;
            n.dir = remover(n.dir, sucessor.chave);
        }
        return balancear(n);
    }

    private void emOrdem(No<K, V> n, List<V> lista) {
        if (n == null) return;
        emOrdem(n.esq, lista);
        lista.add(n.valor);
        emOrdem(n.dir, lista);
    }

    private void intervalo(No<K, V> n, K min, K max, List<V> lista) {
        if (n == null) return;
        if (min.compareTo(n.chave) < 0) intervalo(n.esq, min, max, lista);
        if (min.compareTo(n.chave) <= 0 && max.compareTo(n.chave) >= 0) lista.add(n.valor);
        if (max.compareTo(n.chave) > 0) intervalo(n.dir, min, max, lista);
    }

    private int altura(No<K, V> n) { return n == null ? 0 : n.altura; }

    private int fator(No<K, V> n) { return altura(n.esq) - altura(n.dir); }

    private void atualizar(No<K, V> n) { n.altura = 1 + Math.max(altura(n.esq), altura(n.dir)); }

    private No<K, V> balancear(No<K, V> n) {
        atualizar(n);
        int f = fator(n);
        if (f > 1) {                                                  // pesado à esquerda
            if (fator(n.esq) < 0) n.esq = rotacaoEsquerda(n.esq);     // caso esquerda-direita
            return rotacaoDireita(n);
        }
        if (f < -1) {                                                 // pesado à direita
            if (fator(n.dir) > 0) n.dir = rotacaoDireita(n.dir);      // caso direita-esquerda
            return rotacaoEsquerda(n);
        }
        return n;
    }

    private No<K, V> rotacaoDireita(No<K, V> y) {
        No<K, V> x = y.esq;
        y.esq = x.dir;
        x.dir = y;
        atualizar(y);
        atualizar(x);
        return x;
    }

    private No<K, V> rotacaoEsquerda(No<K, V> x) {
        No<K, V> y = x.dir;
        x.dir = y.esq;
        y.esq = x;
        atualizar(x);
        atualizar(y);
        return y;
    }
}
