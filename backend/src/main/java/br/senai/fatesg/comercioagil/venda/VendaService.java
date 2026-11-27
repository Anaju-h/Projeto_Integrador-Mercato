package br.senai.fatesg.comercioagil.venda;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.NumberFormat;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.senai.fatesg.comercioagil.cliente.ClienteRepository;
import br.senai.fatesg.comercioagil.comum.evento.DadosAlteradosEvent;
import br.senai.fatesg.comercioagil.comum.excecao.RecursoNaoEncontradoException;
import br.senai.fatesg.comercioagil.comum.excecao.RegraNegocioException;
import br.senai.fatesg.comercioagil.produto.Produto;
import br.senai.fatesg.comercioagil.produto.ProdutoRepository;

@Service
public class VendaService {
    private static final BigDecimal TOTAL_MAXIMO = new BigDecimal("99999999.99");

    private final VendaRepository vendas;
    private final ProdutoRepository produtos;
    private final ClienteRepository clientes;
    private final ApplicationEventPublisher eventos;

    public VendaService(VendaRepository vendas, ProdutoRepository produtos, ClienteRepository clientes,
                        ApplicationEventPublisher eventos) {
        this.vendas = vendas;
        this.produtos = produtos;
        this.clientes = clientes;
        this.eventos = eventos;
    }

    @Transactional(readOnly = true)
    public VendaDTO.Pagina listar(long pagina, VendaDTO.Status status, String busca, LocalDate data) {
        var filtro = filtro(status, busca, data);
        var totais = vendas.totais(filtro);
        long paginas = vendas.paginas(totais.total());
        long atual = Math.clamp(pagina, 1, paginas);
        return new VendaDTO.Pagina(vendas.listar(filtro, atual), atual, paginas, totais.total(),
            totais.totalFiltrado(), vendas.resumo());
    }

    @Transactional(readOnly = true)
    public List<VendaDTO.Exportacao> exportar(VendaDTO.Status status, String busca, LocalDate data) {
        return vendas.exportar(filtro(status, busca, data));
    }

    @Transactional(readOnly = true)
    public VendaDTO.Regras regras(boolean administrador) {
        return new VendaDTO.Regras(administrador ? null : vendas.limiteDescontoOperador());
    }

    @Transactional(readOnly = true)
    public VendaDTO.Detalhe detalhe(long id) {
        var v = vendas.consultar(id).orElseThrow(() -> new RecursoNaoEncontradoException("Venda", id));
        return new VendaDTO.Detalhe(v.id(), v.dataHora(), v.cliente(), v.usuario(), v.formaPagamento(),
            v.status(), v.desconto(), v.total(), vendas.itens(id));
    }

    @Transactional
    public VendaDTO.Detalhe registrar(VendaDTO.Request req, Integer usuario, boolean administrador) {
        validarCliente(req);
        BigDecimal desconto = req.desconto() == null ? BigDecimal.ZERO : req.desconto();
        Map<Produto, Integer> itens = carregarItens(req);
        BigDecimal subtotal = itens.entrySet().stream()
            .map(item -> item.getKey().getPrecoVenda().multiply(BigDecimal.valueOf(item.getValue())))
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        if (desconto.compareTo(subtotal) > 0) {
            throw erro("desconto", "O desconto não pode superar o subtotal.");
        }
        if (!administrador) validarLimiteDesconto(desconto, subtotal);
        if (subtotal.subtract(desconto).compareTo(TOTAL_MAXIMO) > 0) {
            throw erro("itens", "O valor total ultrapassa o limite por venda.");
        }
        long id = vendas.criar(usuario, req.clienteId(), req.formaPagamento(), desconto);
        itens.forEach((produto, quantidade) -> {
            vendas.incluirItem(id, produto.getId(), quantidade, produto.getPrecoVenda());
            if (produto.getTipo() == Produto.Tipo.FISICO) {
                vendas.movimentar(id, produto.getId(), quantidade, "SAIDA", "Venda #" + id, usuario);
            }
        });
        publicarAlteracao();
        return detalhe(id);
    }

    @Transactional
    public void cancelar(long id, Integer usuario) {
        var status = vendas.bloquear(id).orElseThrow(() -> new RecursoNaoEncontradoException("Venda", id));
        if (status == VendaDTO.Status.CANCELADA) throw new RegraNegocioException("Esta venda já está cancelada.");

        for (var saida : vendas.saidasRegistradas(id)) {
            var produto = bloquearProduto(saida.produtoId());
            if (produto.getTipo() != Produto.Tipo.FISICO) {
                throw new RegraNegocioException("O item " + produto.getDescricao()
                    + " foi convertido em serviço. Volte o cadastro para produto físico antes de cancelar.");
            }
            if ((long) produto.getEstoqueAtual() + saida.quantidade() > Integer.MAX_VALUE) {
                throw new RegraNegocioException("A devolução ultrapassa o limite de estoque de " + produto.getDescricao() + ".");
            }
            vendas.movimentar(id, saida.produtoId(), saida.quantidade(), "ENTRADA", "Cancelamento da venda #" + id, usuario);
        }
        vendas.cancelar(id);
        publicarAlteracao();
    }

    private static VendaRepository.Filtro filtro(VendaDTO.Status status, String busca, LocalDate data) {
        return new VendaRepository.Filtro(status == null ? null : status.name(),
            busca == null || busca.isBlank() ? null : busca.strip(), data);
    }

    /** RN: o operador só pode dar desconto até o limite configurado pelo administrador (% do subtotal). */
    private void validarLimiteDesconto(BigDecimal desconto, BigDecimal subtotal) {
        if (desconto.signum() == 0) return;
        int limite = vendas.limiteDescontoOperador();
        BigDecimal maximo = subtotal.multiply(BigDecimal.valueOf(limite)).divide(BigDecimal.valueOf(100), 2, RoundingMode.DOWN);
        if (desconto.compareTo(maximo) > 0) {
            throw erro("desconto", "Desconto acima do permitido para o operador (" + limite + "% do subtotal, até "
                + NumberFormat.getCurrencyInstance(Locale.forLanguageTag("pt-BR")).format(maximo).replace('\u00A0', ' ') + "). Peça ao administrador.");
        }
    }

    private void validarCliente(VendaDTO.Request req) {
        if (req.formaPagamento() == VendaDTO.Pagamento.FIADO) {
            throw erro("formaPagamento", "Venda a prazo não é aceita. Use PIX, dinheiro ou cartão.");
        }
        if (req.clienteId() == null) return;
        if (!clientes.bloquearAtivo(req.clienteId()).orElse(false)) {
            throw erro("clienteId", "Selecione um cliente ativo.");
        }
    }

    private Map<Produto, Integer> carregarItens(VendaDTO.Request req) {
        Map<Produto, Integer> itens = new LinkedHashMap<>();
        // Todas as vendas bloqueiam os produtos na mesma ordem.
        for (var item : req.itens().stream().sorted(java.util.Comparator.comparing(VendaDTO.ItemRequest::produtoId)).toList()) {
            var produto = bloquearProduto(item.produtoId());
            if (!produto.isAtivo()) throw erro("itens", "O item " + produto.getDescricao() + " está inativo.");
            if (itens.putIfAbsent(produto, item.quantidade()) != null) {
                throw erro("itens", "Informe cada produto ou serviço apenas uma vez.");
            }
            if (produto.getTipo() == Produto.Tipo.FISICO && item.quantidade() > produto.getEstoqueAtual()) {
                throw erro("itens", "Estoque insuficiente de %s: pedido %d, disponível %d."
                    .formatted(produto.getDescricao(), item.quantidade(), produto.getEstoqueAtual()));
            }
        }
        return itens;
    }

    private Produto bloquearProduto(int id) {
        return produtos.bloquearPorId(id).orElseThrow(() -> erro("itens", "Produto inexistente: " + id + "."));
    }

    private void publicarAlteracao() {
        eventos.publishEvent(new DadosAlteradosEvent(DadosAlteradosEvent.Origem.VENDA));
    }

    private static RegraNegocioException erro(String campo, String mensagem) {
        return new RegraNegocioException(mensagem, Map.of(campo, mensagem));
    }
}
