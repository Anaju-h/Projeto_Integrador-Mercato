package br.senai.fatesg.comercioagil.estoque;

import java.time.LocalDate;
import java.util.List;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

@Repository
public class EstoqueRepository {
    private static final String CONSULTA = """
        SELECT m.id, m.tipo, m.quantidade, m.motivo, m.venda_id, u.nome AS usuario, m.criado_em
        FROM movimentacao_estoque m
        JOIN usuario u ON u.id = m.usuario_id
        """;

    private final JdbcClient db;

    public EstoqueRepository(JdbcClient db) {
        this.db = db;
    }

    public List<EstoqueDTO.Movimentacao> listar(Integer produtoId, LocalDate de, LocalDate ate) {
        var sql = new StringBuilder(CONSULTA).append("WHERE m.produto_id = :produtoId");
        if (de != null) sql.append(" AND m.criado_em >= :inicio");
        if (ate != null) sql.append(" AND m.criado_em <= :fim");
        sql.append(" ORDER BY m.criado_em DESC, m.id DESC");

        var consulta = db.sql(sql.toString()).param("produtoId", produtoId);
        if (de != null) consulta.param("inicio", de.atStartOfDay());
        if (ate != null) consulta.param("fim", ate.atTime(23, 59, 59, 999_999_000));
        return consulta.query(EstoqueDTO.Movimentacao.class).list();
    }

    public EstoqueDTO.Movimentacao registrar(EstoqueDTO.Request req, Integer usuarioId) {
        var chave = new GeneratedKeyHolder();
        db.sql("""
            INSERT INTO movimentacao_estoque (produto_id, tipo, quantidade, motivo, usuario_id)
            VALUES (:produtoId, :tipo, :quantidade, :motivo, :usuarioId)
            """)
            .param("produtoId", req.produtoId())
            .param("tipo", req.tipo().name())
            .param("quantidade", req.quantidade())
            .param("motivo", req.motivo().strip())
            .param("usuarioId", usuarioId)
            .update(chave);
        return db.sql(CONSULTA + "WHERE m.id = :id").param("id", chave.getKey().longValue())
            .query(EstoqueDTO.Movimentacao.class).single();
    }
}
