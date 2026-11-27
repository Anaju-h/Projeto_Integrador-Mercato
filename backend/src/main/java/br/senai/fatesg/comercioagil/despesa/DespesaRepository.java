package br.senai.fatesg.comercioagil.despesa;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

import br.senai.fatesg.comercioagil.categoria.CategoriaDTO;
import br.senai.fatesg.comercioagil.inteligencia.RegraDespesaForaDoPadrao;

@Repository
public class DespesaRepository {
    private static final String CONSULTA = """
        SELECT d.id, d.data_despesa AS data, d.descricao, d.valor, d.categoria_despesa_id AS categoria_id,
               c.nome AS categoria, d.fornecedor_id, f.razao_social AS fornecedor
        FROM despesa d JOIN categoria_despesa c ON c.id = d.categoria_despesa_id
        LEFT JOIN fornecedor f ON f.id = d.fornecedor_id
        """;

    public record Vinculos(Integer categoriaId, Integer fornecedorId) {}

    private final JdbcClient db;

    public DespesaRepository(JdbcClient db) {
        this.db = db;
    }

    public LocalDate hoje() {
        return db.sql("SELECT CURRENT_DATE").query(LocalDate.class).single();
    }

    public List<DespesaDTO.Item> listar(LocalDate inicio, LocalDate fim) {
        return db.sql(CONSULTA + "WHERE d.data_despesa >= :inicio AND d.data_despesa < :fim ORDER BY d.data_despesa DESC, d.id DESC")
            .param("inicio", inicio).param("fim", fim).query(DespesaDTO.Item.class).list();
    }

    public BigDecimal total(LocalDate inicio, LocalDate fim) {
        return db.sql("SELECT COALESCE(SUM(valor), 0) FROM despesa WHERE data_despesa >= :inicio AND data_despesa < :fim")
            .param("inicio", inicio).param("fim", fim).query(BigDecimal.class).single();
    }

    public List<RegraDespesaForaDoPadrao.Entrada> consultarCategorias(LocalDate inicio, LocalDate fim, int meses) {
        return db.sql("""
            SELECT c.id AS categoria_id, c.nome AS categoria, SUM(d.valor) AS total_mes_atual,
                   fn_media_despesa_categoria(c.id, :inicio, :meses) AS media_historica, :meses AS meses_media
            FROM despesa d JOIN categoria_despesa c ON c.id = d.categoria_despesa_id
            WHERE d.data_despesa >= :inicio AND d.data_despesa < :fim
            GROUP BY c.id, c.nome ORDER BY c.nome, c.id
            """).param("inicio", inicio).param("fim", fim).param("meses", meses)
            .query(RegraDespesaForaDoPadrao.Entrada.class).list();
    }

    public BigDecimal parametro(String chave, BigDecimal padrao) {
        return db.sql("SELECT valor FROM parametro WHERE chave = :chave").param("chave", chave)
            .query(BigDecimal.class).optional().orElse(padrao);
    }

    public Optional<Vinculos> bloquearDespesa(long id) {
        return db.sql("""
            SELECT categoria_despesa_id AS categoria_id, fornecedor_id
            FROM despesa WHERE id = :id FOR UPDATE
            """).param("id", id).query(Vinculos.class).optional();
    }

    public long criar(DespesaDTO.Request req, Integer usuarioId) {
        var chave = new GeneratedKeyHolder();
        preencher("""
            INSERT INTO despesa (descricao, valor, data_despesa, categoria_despesa_id, fornecedor_id, usuario_id)
            VALUES (:descricao, :valor, :data, :categoria, :fornecedor, :usuario)
            """, req).param("usuario", usuarioId).update(chave);
        return chave.getKey().longValue();
    }

    public void atualizar(long id, DespesaDTO.Request req) {
        preencher("""
            UPDATE despesa SET descricao = :descricao, valor = :valor, data_despesa = :data,
                categoria_despesa_id = :categoria, fornecedor_id = :fornecedor
            WHERE id = :id
            """, req).param("id", id).update();
    }

    private JdbcClient.StatementSpec preencher(String sql, DespesaDTO.Request req) {
        return db.sql(sql).param("descricao", req.descricao().strip()).param("valor", req.valor()).param("data", req.data())
            .param("categoria", req.categoriaId()).param("fornecedor", req.fornecedorId());
    }

    public DespesaDTO.Item consultar(long id) {
        return db.sql(CONSULTA + "WHERE d.id = :id").param("id", id).query(DespesaDTO.Item.class).single();
    }

    public boolean excluir(long id) {
        return db.sql("DELETE FROM despesa WHERE id = :id").param("id", id).update() > 0;
    }

    public List<CategoriaDTO.Response> categoriasAtivas() {
        return db.sql("SELECT id, nome, ativo FROM categoria_despesa WHERE ativo ORDER BY nome, id")
            .query(CategoriaDTO.Response.class).list();
    }

    public Optional<CategoriaDTO.Response> bloquearCategoria(Integer id) {
        return db.sql("SELECT id, nome, ativo FROM categoria_despesa WHERE id = :id FOR UPDATE")
            .param("id", id).query(CategoriaDTO.Response.class).optional();
    }

    public Integer criarCategoria(String nome) {
        var chave = new GeneratedKeyHolder();
        db.sql("INSERT INTO categoria_despesa (nome) VALUES (:nome)").param("nome", nome).update(chave);
        return chave.getKey().intValue();
    }

    public void renomearCategoria(Integer id, String nome) {
        db.sql("UPDATE categoria_despesa SET nome = :nome WHERE id = :id").param("nome", nome).param("id", id).update();
    }

    public void inativarCategoria(Integer id) {
        db.sql("UPDATE categoria_despesa SET ativo = FALSE WHERE id = :id").param("id", id).update();
    }
}
