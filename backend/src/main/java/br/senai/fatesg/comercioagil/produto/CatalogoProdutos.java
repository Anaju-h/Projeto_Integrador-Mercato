package br.senai.fatesg.comercioagil.produto;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

import br.senai.fatesg.comercioagil.comum.evento.DadosAlteradosEvent;
import br.senai.fatesg.comercioagil.estrutura.ArvoreAVL;

@Component
public class CatalogoProdutos {
    private static final Pattern ACENTOS = Pattern.compile("\\p{M}+");

    private record Chave(String descricao, int id) implements Comparable<Chave> {
        @Override
        public int compareTo(Chave outra) {
            int comparacao = descricao.compareTo(outra.descricao);
            return comparacao != 0 ? comparacao : Integer.compare(id, outra.id);
        }
    }

    private final ProdutoRepository repo;
    private ArvoreAVL<Chave, Integer> indice;

    public CatalogoProdutos(ProdutoRepository repo) {
        this.repo = repo;
    }

    public synchronized List<Integer> buscarIds(String termo) {
        String prefixo = normalizar(termo);
        if (prefixo.isEmpty()) return List.of();
        if (indice == null) {
            indice = new ArvoreAVL<>();
            for (var entrada : repo.carregarCatalogoAtivo()) {
                indice.inserir(new Chave(normalizar(entrada.getDescricao()), entrada.getId()), entrada.getId());
            }
        }
        return indice.intervalo(new Chave(prefixo, 0), new Chave(prefixo + Character.MAX_VALUE, Integer.MAX_VALUE));
    }

    @TransactionalEventListener
    public synchronized void invalidar(DadosAlteradosEvent evento) {
        if (evento.origem() == DadosAlteradosEvent.Origem.PRODUTO) indice = null;
    }

    private static String normalizar(String texto) {
        return ACENTOS.matcher(Normalizer.normalize(texto.strip(), Normalizer.Form.NFD))
            .replaceAll("").toLowerCase(Locale.ROOT);
    }
}
