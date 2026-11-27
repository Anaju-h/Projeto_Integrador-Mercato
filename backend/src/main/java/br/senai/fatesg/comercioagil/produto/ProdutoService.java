package br.senai.fatesg.comercioagil.produto;

import java.sql.SQLException;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.senai.fatesg.comercioagil.categoria.CategoriaRepository;
import br.senai.fatesg.comercioagil.comum.evento.DadosAlteradosEvent;
import br.senai.fatesg.comercioagil.comum.excecao.RecursoNaoEncontradoException;
import br.senai.fatesg.comercioagil.comum.excecao.RegraNegocioException;
import br.senai.fatesg.comercioagil.fornecedor.FornecedorRepository;

@Service
public class ProdutoService {
    private final ProdutoRepository produtos;
    private final CategoriaRepository categorias;
    private final FornecedorRepository fornecedores;
    private final CatalogoProdutos catalogo;
    private final ApplicationEventPublisher eventos;

    public ProdutoService(ProdutoRepository produtos, CategoriaRepository categorias, FornecedorRepository fornecedores,
                          CatalogoProdutos catalogo, ApplicationEventPublisher eventos) {
        this.produtos = produtos;
        this.categorias = categorias;
        this.fornecedores = fornecedores;
        this.catalogo = catalogo;
        this.eventos = eventos;
    }

    /** Lista na ordem do catálogo (percurso em ordem da árvore AVL); preço e estoque vêm do banco na hora. */
    @Transactional(readOnly = true)
    public List<ProdutoDTO.Response> listar() {
        return naOrdem(catalogo.idsEmOrdem());
    }

    /** Busca pelo começo de qualquer palavra do nome ou pelo código, usando os índices AVL do catálogo. */
    @Transactional(readOnly = true)
    public List<ProdutoDTO.Response> buscarPorPrefixo(String prefixo) {
        if (prefixo.length() > 120) return List.of();
        return naOrdem(catalogo.buscarIds(prefixo));
    }

    public CatalogoProdutos.Estatisticas estatisticasDoCatalogo() {
        return catalogo.estatisticas();
    }

    private List<ProdutoDTO.Response> naOrdem(List<Integer> ids) {
        if (ids.isEmpty()) return List.of();
        var porId = produtos.listarAtivosPorIds(ids).stream()
            .collect(Collectors.toMap(Produto::getId, Function.identity()));
        return ids.stream().filter(porId::containsKey).map(porId::get).map(this::resposta).toList();
    }

    @Transactional
    public ProdutoDTO.Response salvar(Integer id, ProdutoDTO.Request req) {
        var categoria = categorias.bloquearPorId(req.categoriaId())
            .filter(c -> Boolean.TRUE.equals(c.getAtivo()))
            .orElseThrow(() -> erroCampo("categoriaId", "Selecione uma categoria ativa."));
        var fornecedor = req.fornecedorId() == null || req.tipo() == Produto.Tipo.SERVICO ? null
            : fornecedores.bloquearPorId(req.fornecedorId()).filter(f -> f.isAtivo())
                .orElseThrow(() -> erroCampo("fornecedorId", "Selecione um fornecedor ativo."));

        var produto = id == null ? new Produto() : buscar(id);
        if (!produto.isAtivo()) throw new RegraNegocioException("Este produto está inativo.");
        if (req.tipo() == Produto.Tipo.SERVICO && produto.getEstoqueAtual() > 0) {
            throw erroCampo("tipo", "Zere o estoque antes de converter o produto em serviço.");
        }
        produto.setCodigo(req.codigo().strip());
        produto.setDescricao(req.descricao().strip());
        produto.setTipo(req.tipo());
        produto.setCategoria(categoria);
        produto.setFornecedor(fornecedor);
        produto.setPrecoVenda(req.precoVenda());
        produto.setPrecoCusto(req.precoCusto());
        produto.setEstoqueMinimo(req.tipo() == Produto.Tipo.SERVICO ? 0 : req.estoqueMinimo());
        try {
            produtos.saveAndFlush(produto);
        } catch (DataIntegrityViolationException e) {
            if (e.getMostSpecificCause() instanceof SQLException sql && sql.getErrorCode() == 1062) {
                throw erroCampo("codigo", "Já existe um produto com este código.");
            }
            throw e;
        }
        publicarAlteracao();
        return resposta(produto);
    }

    @Transactional
    public void inativar(Integer id) {
        buscar(id).setAtivo(false);
        publicarAlteracao();
    }

    private Produto buscar(Integer id) {
        return produtos.bloquearPorId(id).orElseThrow(() -> new RecursoNaoEncontradoException("Produto", id));
    }

    private void publicarAlteracao() {
        eventos.publishEvent(new DadosAlteradosEvent(DadosAlteradosEvent.Origem.PRODUTO));
    }

    private static RegraNegocioException erroCampo(String campo, String mensagem) {
        return new RegraNegocioException(mensagem, Map.of(campo, mensagem));
    }

    private ProdutoDTO.Response resposta(Produto p) {
        var fornecedor = p.getFornecedor();
        return new ProdutoDTO.Response(p.getId(), p.getCodigo(), p.getDescricao(), p.getTipo(),
            p.getCategoria().getId(), p.getCategoria().getNome(), fornecedor == null ? null : fornecedor.getId(),
            fornecedor == null ? null : fornecedor.getRazaoSocial(), p.getPrecoVenda(), p.getPrecoCusto(),
            p.getEstoqueAtual(), p.getEstoqueMinimo(), p.isAtivo());
    }
}
