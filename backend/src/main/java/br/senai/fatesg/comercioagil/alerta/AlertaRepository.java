package br.senai.fatesg.comercioagil.alerta;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import br.senai.fatesg.comercioagil.inteligencia.ClassificacaoAbc;
import br.senai.fatesg.comercioagil.inteligencia.Recomendacao;
import br.senai.fatesg.comercioagil.inteligencia.RegraDespesaForaDoPadrao;
import br.senai.fatesg.comercioagil.inteligencia.TipoAlerta;

@Repository
public class AlertaRepository {
    public record Produto(int id, String descricao, int estoqueAtual, int estoqueMinimo) {}
    public record VendaDia(int produtoId, LocalDate dia, long quantidade) {}
    public record Pendente(long id, TipoAlerta tipo, AlertaDTO.Referencia referenciaTipo, Integer referenciaId,
                           String titulo, String dadosEntrada, String regra, String resultado) {}

    private final JdbcClient db;

    public AlertaRepository(JdbcClient db) {
        this.db = db;
    }

    public LocalDate hoje() {
        return db.sql("SELECT CURRENT_DATE").query(LocalDate.class).single();
    }

    public List<AlertaDTO.Parametro> parametros(boolean bloquear) {
        String sql = "SELECT chave, valor, descricao FROM parametro ORDER BY chave";
        return db.sql(bloquear ? sql + " FOR UPDATE" : sql).query(AlertaDTO.Parametro.class).list();
    }

    public void atualizarParametro(String chave, BigDecimal valor) {
        db.sql("UPDATE parametro SET valor = :valor WHERE chave = :chave")
            .param("chave", chave).param("valor", valor).update();
    }

    public List<Produto> produtosFisicos() {
        return db.sql("""
            SELECT id, descricao, estoque_atual, estoque_minimo
            FROM vw_produto_estoque WHERE tipo = 'FISICO' ORDER BY id
            """).query(Produto.class).list();
    }

    public List<VendaDia> vendasDiarias(LocalDate inicio, LocalDate fim) {
        return db.sql("""
            SELECT produto_id, dia, quantidade FROM vw_vendas_produto_dia WHERE dia BETWEEN :inicio AND :fim
            """).param("inicio", inicio).param("fim", fim).query(VendaDia.class).list();
    }

    public List<ClassificacaoAbc.Entrada> vendasDoMes(LocalDate inicio, LocalDate fim) {
        return db.sql("""
            SELECT produto_id, descricao, SUM(valor) AS valor_vendido
            FROM vw_vendas_produto_dia WHERE dia BETWEEN :inicio AND :fim
            GROUP BY produto_id, descricao ORDER BY produto_id
            """).param("inicio", inicio).param("fim", fim).query(ClassificacaoAbc.Entrada.class).list();
    }

    public List<RegraDespesaForaDoPadrao.Entrada> despesasDoMes(LocalDate inicio, LocalDate fim, int meses) {
        return db.sql("""
            SELECT c.id AS categoria_id, c.nome AS categoria, SUM(d.valor) AS total_mes_atual,
                   fn_media_despesa_categoria(c.id, :inicio, :meses) AS media_historica, :meses AS meses_media
            FROM despesa d JOIN categoria_despesa c ON c.id = d.categoria_despesa_id
            WHERE d.data_despesa BETWEEN :inicio AND :fim
            GROUP BY c.id, c.nome ORDER BY c.id
            """).param("inicio", inicio).param("fim", fim).param("meses", meses)
            .query(RegraDespesaForaDoPadrao.Entrada.class).list();
    }

    public List<Pendente> bloquearPendentes() {
        return db.sql("""
            SELECT id, tipo, referencia_tipo, referencia_id, titulo, dados_entrada, regra, resultado
            FROM alerta WHERE status <> 'RESOLVIDO'
            ORDER BY status = 'VISTO' DESC, id FOR UPDATE
            """).query(Pendente.class).list();
    }

    public void gravar(Long id, AlertaDTO.Referencia referencia, Recomendacao recomendacao) {
        String titulo = recomendacao.titulo();
        if (titulo.length() > 150) titulo = titulo.substring(0, titulo.offsetByCodePoints(0, Math.min(150, titulo.codePointCount(0, titulo.length()))));
        if (id == null) {
            db.sql("""
                INSERT INTO alerta (tipo, referencia_tipo, referencia_id, titulo, dados_entrada, regra, resultado)
                VALUES (:tipo, :referencia, :referenciaId, :titulo, :dados, :regra, :resultado)
                """).param("tipo", recomendacao.tipo().name()).param("referencia", referencia.name())
                .param("referenciaId", recomendacao.referenciaId()).param("titulo", titulo)
                .param("dados", recomendacao.dadosEntrada()).param("regra", recomendacao.regra())
                .param("resultado", recomendacao.resultado()).update();
        } else {
            db.sql("""
                UPDATE alerta SET titulo = :titulo, dados_entrada = :dados, regra = :regra, resultado = :resultado
                WHERE id = :id
                """).param("id", id).param("titulo", titulo).param("dados", recomendacao.dadosEntrada())
                .param("regra", recomendacao.regra()).param("resultado", recomendacao.resultado()).update();
        }
    }

    public List<AlertaDTO.Resposta> listar(boolean admin, boolean resolvidos) {
        return db.sql("""
            SELECT a.id, a.tipo, a.status, a.titulo, a.dados_entrada, a.regra, a.resultado,
                   a.referencia_tipo, a.referencia_id, COALESCE(p.descricao, c.nome) AS referencia_nome, a.criado_em
            FROM alerta a
            LEFT JOIN produto p ON a.referencia_tipo = 'PRODUTO' AND p.id = a.referencia_id
            LEFT JOIN categoria_despesa c ON a.referencia_tipo = 'DESPESA' AND c.id = a.referencia_id
            WHERE (a.status = 'RESOLVIDO') = :resolvidos
              AND (:admin OR a.tipo IN ('REPOSICAO', 'RISCO_RUPTURA'))
            ORDER BY a.status = 'ATIVO' DESC, a.criado_em DESC, a.id DESC
            """).param("admin", admin).param("resolvidos", resolvidos).query(AlertaDTO.Resposta.class).list();
    }

    public List<Long> bloquearVisiveis(Collection<Long> ids, boolean admin) {
        return db.sql("""
            SELECT id FROM alerta WHERE id IN (:ids) AND (:admin OR tipo IN ('REPOSICAO', 'RISCO_RUPTURA'))
            ORDER BY id FOR UPDATE
            """).param("ids", ids).param("admin", admin).query(Long.class).list();
    }

    public void mudarStatus(Collection<Long> ids, AlertaDTO.Status status) {
        if (ids.isEmpty()) return;
        db.sql("UPDATE alerta SET status = :status WHERE id IN (:ids)")
            .param("status", status.name()).param("ids", ids).update();
    }
}
