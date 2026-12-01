package br.senai.fatesg.comercioagil.estoque;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.senai.fatesg.comercioagil.comum.evento.DadosAlteradosEvent;
import br.senai.fatesg.comercioagil.comum.excecao.RecursoNaoEncontradoException;
import br.senai.fatesg.comercioagil.comum.excecao.RegraNegocioException;
import br.senai.fatesg.comercioagil.produto.Produto;
import br.senai.fatesg.comercioagil.produto.ProdutoRepository;

@Service
public class EstoqueService {
    private final ProdutoRepository produtos;
    private final EstoqueRepository estoque;
    private final ApplicationEventPublisher eventos;

    public EstoqueService(ProdutoRepository produtos, EstoqueRepository estoque, ApplicationEventPublisher eventos) {
        this.produtos = produtos;
        this.estoque = estoque;
        this.eventos = eventos;
    }

    @Transactional(readOnly = true)
    public List<EstoqueDTO.Movimentacao> listar(Integer produtoId, LocalDate de, LocalDate ate) {
        if (!produtos.existsById(produtoId)) throw new RecursoNaoEncontradoException("Produto", produtoId);
        if (de != null && ate != null && de.isAfter(ate)) {
            String mensagem = "A data final deve ser igual ou posterior à data inicial.";
            throw new RegraNegocioException(mensagem, Map.of("ate", mensagem));
        }
        return estoque.listar(produtoId, de, ate);
    }

    @Transactional
    public EstoqueDTO.Movimentacao registrar(EstoqueDTO.Request req, Integer usuarioId) {
        var produto = produtos.bloquearPorId(req.produtoId())
            .orElseThrow(() -> new RecursoNaoEncontradoException("Produto", req.produtoId()));
        if (!produto.isAtivo() || produto.getTipo() != Produto.Tipo.FISICO) {
            String mensagem = "Escolha um produto físico ativo para movimentar o estoque.";
            throw new RegraNegocioException(mensagem, Map.of("produtoId", mensagem));
        }
        if (req.tipo() == EstoqueDTO.Tipo.ENTRADA
                && (long) produto.getEstoqueAtual() + req.quantidade() > Integer.MAX_VALUE) {
            String mensagem = "A entrada ultrapassa o limite de unidades em estoque.";
            throw new RegraNegocioException(mensagem, Map.of("quantidade", mensagem));
        }

        // As triggers do MySQL validam a saída e atualizam o saldo na mesma transação do lançamento.
        var movimentacao = estoque.registrar(req, usuarioId);
        eventos.publishEvent(new DadosAlteradosEvent(DadosAlteradosEvent.Origem.ESTOQUE));
        return movimentacao;
    }
}
