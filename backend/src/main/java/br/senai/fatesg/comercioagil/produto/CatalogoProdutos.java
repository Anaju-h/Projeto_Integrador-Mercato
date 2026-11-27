package br.senai.fatesg.comercioagil.produto;

import java.text.Normalizer;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

import br.senai.fatesg.comercioagil.comum.evento.DadosAlteradosEvent;
import br.senai.fatesg.comercioagil.estrutura.ArvoreAVL;

/**
 * Catálogo de produtos em memória, organizado em árvores AVL (Estrutura de Dados II).
 *
 * Os produtos ativos são lidos do banco e inseridos nas árvores ANTES de o sistema usá-los:
 * - porNome:    chave (descrição normalizada, id) → lista de produtos em ordem alfabética (percurso em ordem);
 * - porPalavra: chave (cada palavra da descrição, id) → busca por qualquer palavra do nome ("canastra" acha
 *               "Queijo Canastra meia-cura"), por prefixo da palavra, em O(log n + k);
 * - porCodigo:  chave código → busca exata ou por início do código.
 *
 * As árvores guardam a organização (ordem e índices) e os ids; preço e estoque são lidos do banco na hora,
 * então o catálogo nunca mostra estoque desatualizado. Ele é recarregado quando um produto é criado,
 * editado ou inativado (DadosAlteradosEvent).
 */
@Component
public class CatalogoProdutos {
    private static final Pattern ACENTOS = Pattern.compile("\\p{M}+");
    private static final Pattern SEPARADORES = Pattern.compile("[^\\p{L}\\p{N}]+");
    /** Palavras que não ajudam a encontrar um produto. */
    private static final Set<String> IGNORADAS = Set.of("de", "da", "do", "das", "dos", "e", "em", "com", "a", "o");

    /** Chave composta: texto + id, para permitir textos repetidos (dois produtos com a mesma palavra). */
    record Chave(String texto, int id) implements Comparable<Chave> {
        @Override
        public int compareTo(Chave outra) {
            int comparacao = texto.compareTo(outra.texto);
            return comparacao != 0 ? comparacao : Integer.compare(id, outra.id);
        }
    }

    /** Números do índice, para a tela e para o relatório técnico. */
    public record Estatisticas(int produtos, int alturaPorNome, int alturaMinimaPorNome, int palavrasIndexadas,
                               int alturaPorPalavra, long rotacoes, int comparacoesUltimaBusca,
                               long tempoCargaMs, LocalDateTime carregadoEm) {}

    private final ProdutoRepository repo;
    private ArvoreAVL<Chave, Integer> porNome;
    private ArvoreAVL<Chave, Integer> porPalavra;
    private ArvoreAVL<String, Integer> porCodigo;
    private Map<Integer, String> nomeNormalizado;
    private int comparacoesUltimaBusca;
    private long tempoCargaMs;
    private LocalDateTime carregadoEm;

    public CatalogoProdutos(ProdutoRepository repo) {
        this.repo = repo;
    }

    /** Ids de todos os produtos ativos em ordem alfabética (percurso em ordem da árvore por nome). */
    public synchronized List<Integer> idsEmOrdem() {
        carregarSeNecessario();
        return porNome.valoresEmOrdem();
    }

    /**
     * Busca pelo começo de qualquer palavra do nome ou pelo código.
     * Com várias palavras ("queijo serro"), devolve os produtos que têm todas elas.
     * Resultado: primeiro os que começam pelo termo inteiro, depois os demais, em ordem alfabética.
     */
    public synchronized List<Integer> buscarIds(String termo) {
        String normalizado = normalizar(termo == null ? "" : termo);
        if (normalizado.isBlank()) return List.of();
        carregarSeNecessario();
        int comparacoes = 0;

        Set<Integer> resultado = null;
        for (String palavra : palavras(normalizado)) {
            var ids = new LinkedHashSet<>(porPalavra.intervalo(new Chave(palavra, Integer.MIN_VALUE),
                new Chave(palavra + Character.MAX_VALUE, Integer.MAX_VALUE)));
            comparacoes += porPalavra.nosVisitadosNaUltimaConsulta();
            if (resultado == null) resultado = ids; else resultado.retainAll(ids);
        }
        if (resultado == null) resultado = new LinkedHashSet<>();

        // Código: "1101" acha o produto de código 1101 (e os que começam com 1101)
        String codigo = normalizado.strip();
        if (!codigo.contains(" ")) {
            resultado.addAll(porCodigo.intervalo(codigo, codigo + Character.MAX_VALUE));
            comparacoes += porCodigo.nosVisitadosNaUltimaConsulta();
        }
        comparacoesUltimaBusca = comparacoes;

        List<Integer> ordenado = new ArrayList<>(resultado);
        String inicio = normalizado.strip();
        ordenado.sort((a, b) -> {
            String na = nomeNormalizado.getOrDefault(a, ""), nb = nomeNormalizado.getOrDefault(b, "");
            int pa = na.startsWith(inicio) ? 0 : 1, pb = nb.startsWith(inicio) ? 0 : 1;
            return pa != pb ? Integer.compare(pa, pb) : na.compareTo(nb);
        });
        return ordenado;
    }

    public synchronized Estatisticas estatisticas() {
        carregarSeNecessario();
        return new Estatisticas(porNome.tamanho(), porNome.altura(), ArvoreAVL.alturaMinima(porNome.tamanho()),
            porPalavra.tamanho(), porPalavra.altura(), porNome.rotacoes() + porPalavra.rotacoes() + porCodigo.rotacoes(),
            comparacoesUltimaBusca, tempoCargaMs, carregadoEm);
    }

    @TransactionalEventListener
    public synchronized void invalidar(DadosAlteradosEvent evento) {
        if (evento.origem() == DadosAlteradosEvent.Origem.PRODUTO) porNome = null;
    }

    /** Lê os produtos ativos do banco e monta as três árvores. */
    private void carregarSeNecessario() {
        if (porNome != null) return;
        long inicio = System.nanoTime();
        var nome = new ArvoreAVL<Chave, Integer>();
        var palavra = new ArvoreAVL<Chave, Integer>();
        var codigo = new ArvoreAVL<String, Integer>();
        var nomes = new HashMap<Integer, String>();
        for (var entrada : repo.carregarCatalogoAtivo()) {
            int id = entrada.getId();
            String descricao = normalizar(entrada.getDescricao());
            nome.inserir(new Chave(descricao, id), id);
            for (String p : palavras(descricao)) palavra.inserir(new Chave(p, id), id);
            if (entrada.getCodigo() != null) codigo.inserir(normalizar(entrada.getCodigo()), id);
            nomes.put(id, descricao);
        }
        porNome = nome;
        porPalavra = palavra;
        porCodigo = codigo;
        nomeNormalizado = nomes;
        tempoCargaMs = (System.nanoTime() - inicio) / 1_000_000;
        carregadoEm = LocalDateTime.now();
    }

    static List<String> palavras(String normalizado) {
        List<String> lista = new ArrayList<>();
        for (String p : SEPARADORES.split(normalizado)) {
            if (!p.isBlank() && !IGNORADAS.contains(p)) lista.add(p);
        }
        return lista;
    }

    static String normalizar(String texto) {
        return ACENTOS.matcher(Normalizer.normalize(texto.strip(), Normalizer.Form.NFD))
            .replaceAll("").toLowerCase(Locale.ROOT);
    }
}
