package br.senai.fatesg.comercioagil.venda;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

@Repository
public class VendaRepository {
    private static final int TAMANHO_PAGINA = 20;
    private static final String FILTROS = """
        FROM venda v LEFT JOIN cliente c ON c.id = v.cliente_id
        WHERE (:status IS NULL OR v.status = :status)
          AND (:busca IS NULL OR CAST(v.id AS CHAR) = :busca OR LOCATE(:busca, c.nome) > 0)
          AND (:data IS NULL OR (v.data_hora >= :data AND v.data_hora < DATE_ADD(:data, INTERVAL 1 DAY)))
        """;

    public record Filtro(String status, String busca, LocalDate data) {}
    public record Totais(long total, BigDecimal totalFiltrado) {}
    public record Cabecalho(long id, LocalDateTime dataHora, String cliente, String usuario, VendaDTO.Pagamento formaPagamento,
                            VendaDTO.Status status, BigDecimal desconto, BigDecimal total) {}
    public record Saida(int produtoId, int quantidade) {}
    private record Indicadores(BigDecimal valorHoje, long vendasHoje, BigDecimal valorSemana, long vendasSemana,
                               BigDecimal valorAReceber, long vendasAReceber, long vendasCanceladas) {}

    private final JdbcClient db;

    public VendaRepository(JdbcClient db) {
        this.db = db;
    }

    public Totais totais(Filtro filtro) {
        return filtrar("SELECT COUNT(*) AS total, COALESCE(SUM(v.total), 0) AS total_filtrado " + FILTROS, filtro)
            .query(Totais.class).single();
    }

    public List<VendaDTO.Linha> listar(Filtro filtro, long pagina) {
        return filtrar("""
            SELECT v.id, v.data_hora, c.nome AS cliente, v.forma_pagamento, v.total, v.status,
                   (SELECT COUNT(*) FROM item_venda i WHERE i.venda_id = v.id) AS quantidade_itens
            """ + FILTROS + "ORDER BY v.data_hora DESC, v.id DESC LIMIT :limite OFFSET :offset", filtro)
            .param("limite", TAMANHO_PAGINA).param("offset", (pagina - 1) * TAMANHO_PAGINA)
            .query(VendaDTO.Linha.class).list();
    }

    /** Todas as vendas do filtro, sem paginação, para a exportação em CSV. */
    public List<VendaDTO.Exportacao> exportar(Filtro filtro) {
        return filtrar("""
            SELECT v.id, v.data_hora, c.nome AS cliente, u.nome AS operador, v.forma_pagamento,
                   (SELECT COUNT(*) FROM item_venda i WHERE i.venda_id = v.id) AS quantidade_itens,
                   v.desconto, v.total, v.status
            """ + FILTROS.replace("LEFT JOIN cliente c ON c.id = v.cliente_id",
                "LEFT JOIN cliente c ON c.id = v.cliente_id JOIN usuario u ON u.id = v.usuario_id")
            + "ORDER BY v.data_hora DESC, v.id DESC", filtro)
            .query(VendaDTO.Exportacao.class).list();
    }

    /** Limite de desconto do operador em % (tabela `parametro`); usa o padrão se não estiver cadastrado. */
    public int limiteDescontoOperador() {
        var valor = db.sql("SELECT valor FROM parametro WHERE chave = 'DESCONTO_LIMITE_OPERADOR'")
            .query(BigDecimal.class).optional();
        return br.senai.fatesg.comercioagil.alerta.RegraParametro.DESCONTO_LIMITE_OPERADOR
            .ler(valor.map(v -> java.util.Map.of("DESCONTO_LIMITE_OPERADOR", v)).orElse(java.util.Map.of()));
    }

    public long paginas(long total) {
        return Math.max(1, (total + TAMANHO_PAGINA - 1) / TAMANHO_PAGINA);
    }

    private JdbcClient.StatementSpec filtrar(String sql, Filtro filtro) {
        return db.sql(sql).param("status", filtro.status()).param("busca", filtro.busca()).param("data", filtro.data());
    }

    public VendaDTO.Resumo resumo() {
        var r = db.sql("""
            SELECT
              COALESCE(SUM(CASE WHEN ativa AND hoje THEN total END), 0) AS valor_hoje,
              COUNT(CASE WHEN ativa AND hoje THEN 1 END) AS vendas_hoje,
              COALESCE(SUM(CASE WHEN ativa AND semana THEN total END), 0) AS valor_semana,
              COUNT(CASE WHEN ativa AND semana THEN 1 END) AS vendas_semana,
              COALESCE(SUM(CASE WHEN status = 'A_RECEBER' THEN total END), 0) AS valor_a_receber,
              COUNT(CASE WHEN status = 'A_RECEBER' THEN 1 END) AS vendas_a_receber,
              COUNT(CASE WHEN semana AND NOT ativa THEN 1 END) AS vendas_canceladas
            FROM (
              SELECT status, total, status <> 'CANCELADA' AS ativa,
                     data_hora >= CURRENT_DATE AND data_hora < CURRENT_DATE + INTERVAL 1 DAY AS hoje,
                     data_hora >= CURRENT_DATE - INTERVAL 6 DAY AND data_hora < CURRENT_DATE + INTERVAL 1 DAY AS semana
              FROM venda
            ) vendas
            """).query(Indicadores.class).single();
        return new VendaDTO.Resumo(new VendaDTO.Indicador(r.valorHoje(), r.vendasHoje()),
            new VendaDTO.Indicador(r.valorSemana(), r.vendasSemana()),
            new VendaDTO.Indicador(r.valorAReceber(), r.vendasAReceber()), new VendaDTO.Canceladas(r.vendasCanceladas()));
    }

    public Optional<Cabecalho> consultar(long id) {
        return db.sql("""
            SELECT v.id, v.data_hora, c.nome AS cliente, u.nome AS usuario, v.forma_pagamento,
                   v.status, v.desconto, v.total
            FROM venda v LEFT JOIN cliente c ON c.id = v.cliente_id JOIN usuario u ON u.id = v.usuario_id
            WHERE v.id = :id
            """).param("id", id).query(Cabecalho.class).optional();
    }

    public List<VendaDTO.Item> itens(long id) {
        return db.sql("""
            SELECT i.produto_id, p.descricao, i.quantidade, i.preco_unitario, i.subtotal
            FROM item_venda i JOIN produto p ON p.id = i.produto_id
            WHERE i.venda_id = :id ORDER BY i.id
            """).param("id", id).query(VendaDTO.Item.class).list();
    }

    public long criar(Integer usuario, Integer cliente, VendaDTO.Pagamento pagamento, BigDecimal desconto) {
        var chave = new GeneratedKeyHolder();
        db.sql("""
            INSERT INTO venda (usuario_id, cliente_id, forma_pagamento, status, desconto)
            VALUES (:usuario, :cliente, :pagamento, :status, :desconto)
            """).param("usuario", usuario).param("cliente", cliente)
            .param("pagamento", pagamento.name()).param("status", pagamento == VendaDTO.Pagamento.FIADO ? "A_RECEBER" : "CONCLUIDA")
            .param("desconto", desconto).update(chave);
        return chave.getKey().longValue();
    }

    public void incluirItem(long venda, int produto, int quantidade, BigDecimal preco) {
        db.sql("""
            INSERT INTO item_venda (venda_id, produto_id, quantidade, preco_unitario)
            VALUES (:venda, :produto, :quantidade, :preco)
            """).param("venda", venda).param("produto", produto).param("quantidade", quantidade)
            .param("preco", preco).update();
    }

    public Optional<VendaDTO.Status> bloquear(long id) {
        return db.sql("SELECT status FROM venda WHERE id = :id FOR UPDATE")
            .param("id", id).query(VendaDTO.Status.class).optional();
    }

    public List<Saida> saidasRegistradas(long id) {
        return db.sql("""
            SELECT produto_id, SUM(quantidade) AS quantidade FROM movimentacao_estoque
            WHERE venda_id = :id AND tipo = 'SAIDA'
            GROUP BY produto_id ORDER BY produto_id
            """).param("id", id).query(Saida.class).list();
    }

    public void cancelar(long id) {
        db.sql("UPDATE venda SET status = 'CANCELADA' WHERE id = :id").param("id", id).update();
    }

    public void movimentar(long venda, int produto, int quantidade, String tipo, String motivo, Integer usuario) {
        db.sql("""
            INSERT INTO movimentacao_estoque (venda_id, produto_id, tipo, quantidade, motivo, usuario_id)
            VALUES (:venda, :produto, :tipo, :quantidade, :motivo, :usuario)
            """).param("venda", venda).param("produto", produto).param("tipo", tipo)
            .param("quantidade", quantidade).param("motivo", motivo).param("usuario", usuario).update();
    }
}
