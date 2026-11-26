package br.senai.fatesg.comercioagil.relatorio;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class RelatorioRepository {
    public record VendaTotal(BigDecimal faturamento, long vendas) {}
    public record DespesaTotal(BigDecimal despesas, long lancamentosDespesa) {}
    public record VendaDiaria(LocalDate data, BigDecimal faturamento, long vendas) {}
    public record EstoqueBaixo(int produtoId, String descricao, int estoqueAtual, int estoqueMinimo) {}
    public record ProdutoVendido(int produtoId, String codigo, String descricao, String categoria,
                                 long quantidade, BigDecimal valor) {}

    private final JdbcClient db;

    public RelatorioRepository(JdbcClient db) {
        this.db = db;
    }

    public VendaTotal totalVendas(PeriodoConsulta p) {
        return periodo("""
            SELECT COALESCE(SUM(faturamento), 0) AS faturamento, COALESCE(SUM(qtd_vendas), 0) AS vendas
            FROM vw_faturamento_diario WHERE dia >= :inicio AND dia < :fim
            """, p).query(VendaTotal.class).single();
    }

    public DespesaTotal totalDespesas(PeriodoConsulta p) {
        return periodo("""
            SELECT COALESCE(SUM(valor), 0) AS despesas, COUNT(*) AS lancamentos_despesa
            FROM despesa WHERE data_despesa >= :inicio AND data_despesa < :fim
            """, p).query(DespesaTotal.class).single();
    }

    public List<VendaDiaria> vendasDiarias(PeriodoConsulta p) {
        return periodo("""
            SELECT dia AS data, faturamento, qtd_vendas AS vendas
            FROM vw_faturamento_diario WHERE dia >= :inicio AND dia < :fim
            """, p).query(VendaDiaria.class).list();
    }

    public List<EstoqueBaixo> estoqueBaixo() {
        return db.sql("""
            SELECT id AS produto_id, descricao, estoque_atual, estoque_minimo
            FROM vw_produtos_abaixo_minimo ORDER BY estoque_atual, descricao, id
            """).query(EstoqueBaixo.class).list();
    }

    public List<ProdutoVendido> produtosVendidos(PeriodoConsulta p) {
        return periodo("""
            SELECT d.produto_id, p.codigo, d.descricao, c.nome AS categoria,
                   SUM(d.quantidade) AS quantidade, SUM(d.valor) AS valor
            FROM vw_vendas_produto_dia d
            JOIN produto p ON p.id = d.produto_id JOIN categoria c ON c.id = p.categoria_id
            WHERE d.dia >= :inicio AND d.dia < :fim
            GROUP BY d.produto_id, p.codigo, d.descricao, c.nome
            ORDER BY valor DESC, d.produto_id
            """, p).query(ProdutoVendido.class).list();
    }

    public BigDecimal parametro(String chave, BigDecimal padrao) {
        return db.sql("SELECT valor FROM parametro WHERE chave = :chave").param("chave", chave)
            .query(BigDecimal.class).optional().orElse(padrao);
    }

    public List<RelatorioDTO.Venda> vendas(PeriodoConsulta p, RelatorioDTO.Agrupamento agrupamento) {
        return periodo("""
            SELECT %s AS periodo,
                   COUNT(CASE WHEN v.status <> 'CANCELADA' THEN 1 END) AS vendas,
                   COALESCE(SUM(CASE WHEN v.status <> 'CANCELADA' THEN v.total END), 0) AS faturamento,
                   COALESCE(SUM(CASE WHEN v.status <> 'CANCELADA' THEN v.desconto END), 0) AS descontos,
                   COUNT(CASE WHEN v.status = 'CANCELADA' THEN 1 END) AS canceladas
            FROM venda v WHERE v.data_hora >= :inicio AND v.data_hora < :fim
            GROUP BY periodo ORDER BY periodo
            """.formatted(agrupamento.expressao()), p).query(RelatorioDTO.Venda.class).list();
    }

    public List<RelatorioDTO.Pagamento> pagamentos(PeriodoConsulta p) {
        return periodo("""
            SELECT forma_pagamento, COUNT(*) AS vendas, SUM(total) AS valor
            FROM venda WHERE status <> 'CANCELADA' AND data_hora >= :inicio AND data_hora < :fim
            GROUP BY forma_pagamento ORDER BY valor DESC, forma_pagamento
            """, p).query(RelatorioDTO.Pagamento.class).list();
    }

    public List<RelatorioDTO.Despesa> despesas(PeriodoConsulta p) {
        return periodo("""
            SELECT c.nome AS categoria, COUNT(*) AS lancamentos, SUM(d.valor) AS total,
                   ROUND(100 * SUM(d.valor) / SUM(SUM(d.valor)) OVER (), 2) AS percentual
            FROM despesa d JOIN categoria_despesa c ON c.id = d.categoria_despesa_id
            WHERE d.data_despesa >= :inicio AND d.data_despesa < :fim
            GROUP BY c.id, c.nome ORDER BY total DESC, c.nome
            """, p).query(RelatorioDTO.Despesa.class).list();
    }

    public List<RelatorioDTO.Resultado> resultados(PeriodoConsulta p) {
        return periodo("""
            SELECT mes, SUM(faturamento) AS faturamento, SUM(custo) AS custo_mercadoria, SUM(despesas) AS despesas
            FROM (
                SELECT DATE_FORMAT(data_hora, '%Y-%m') AS mes, SUM(total) AS faturamento, 0 AS custo, 0 AS despesas
                FROM venda WHERE status <> 'CANCELADA' AND data_hora >= :inicio AND data_hora < :fim GROUP BY mes
                UNION ALL
                SELECT DATE_FORMAT(v.data_hora, '%Y-%m'), 0, SUM(i.quantidade * p.preco_custo), 0
                FROM venda v JOIN item_venda i ON i.venda_id = v.id JOIN produto p ON p.id = i.produto_id
                WHERE v.status <> 'CANCELADA' AND v.data_hora >= :inicio AND v.data_hora < :fim
                GROUP BY DATE_FORMAT(v.data_hora, '%Y-%m')
                UNION ALL
                SELECT DATE_FORMAT(data_despesa, '%Y-%m'), 0, 0, SUM(valor)
                FROM despesa WHERE data_despesa >= :inicio AND data_despesa < :fim
                GROUP BY DATE_FORMAT(data_despesa, '%Y-%m')
            ) totais GROUP BY mes ORDER BY mes
            """, p).query(RelatorioDTO.Resultado.class).list();
    }

    private JdbcClient.StatementSpec periodo(String sql, PeriodoConsulta p) {
        return db.sql(sql).param("inicio", p.inicio()).param("fim", p.fimExclusivo());
    }
}
