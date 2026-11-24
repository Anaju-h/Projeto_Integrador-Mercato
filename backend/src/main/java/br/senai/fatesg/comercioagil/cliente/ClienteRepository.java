package br.senai.fatesg.comercioagil.cliente;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

@Repository
public class ClienteRepository {
    public record Resumo(Integer id, String nome, String cpfCifrado, String telefone, String email,
                         boolean consentimento, BigDecimal totalComprado, LocalDateTime ultimaCompra,
                         BigDecimal valorAReceber) {}

    private static final String CONSULTA = """
        SELECT c.id, c.nome, c.cpf_cifrado,
               CASE WHEN :admin THEN c.telefone ELSE m.telefone END AS telefone,
               CASE WHEN :admin THEN c.email ELSE m.email END AS email,
               c.consentimento,
               COALESCE(v.total_comprado, 0) AS total_comprado,
               v.ultima_compra,
               COALESCE(v.valor_a_receber, 0) AS valor_a_receber
        FROM cliente c JOIN vw_cliente_mascarado m ON m.id = c.id
        LEFT JOIN (
            SELECT cliente_id, SUM(total) AS total_comprado, MAX(data_hora) AS ultima_compra,
                   SUM(CASE WHEN status = 'A_RECEBER' THEN total ELSE 0 END) AS valor_a_receber
            FROM venda
            WHERE cliente_id IS NOT NULL AND status <> 'CANCELADA'
            GROUP BY cliente_id
        ) v ON v.cliente_id = c.id
        """;

    private final JdbcClient db;

    public ClienteRepository(JdbcClient db) {
        this.db = db;
    }

    public List<Resumo> listarAtivos(boolean admin) {
        return db.sql(CONSULTA + "WHERE c.ativo ORDER BY c.nome, c.id")
            .param("admin", admin).query(Resumo.class).list();
    }

    public Resumo consultar(Integer id, boolean admin) {
        return db.sql(CONSULTA + "WHERE c.id = :id")
            .param("admin", admin).param("id", id).query(Resumo.class).single();
    }

    public Optional<Boolean> bloquearAtivo(Integer id) {
        return db.sql("SELECT ativo FROM cliente WHERE id = :id FOR UPDATE")
            .param("id", id).query(Boolean.class).optional();
    }

    public Integer criar(ClienteDTO.Request req, String cpfCifrado) {
        var chave = new GeneratedKeyHolder();
        db.sql("""
            INSERT INTO cliente (nome, cpf_cifrado, telefone, email, consentimento)
            VALUES (:nome, :cpf, :telefone, :email, :consentimento)
            """)
            .param("nome", req.getNome().strip())
            .param("cpf", cpfCifrado)
            .param("telefone", req.getTelefone())
            .param("email", req.getEmail())
            .param("consentimento", Boolean.TRUE.equals(req.getConsentimento()))
            .update(chave);
        return chave.getKey().intValue();
    }

    public void atualizar(Integer id, ClienteDTO.Request req, String cpfCifrado) {
        db.sql("""
            UPDATE cliente
            SET nome = :nome,
                cpf_cifrado = CASE WHEN :cpfInformado THEN :cpf ELSE cpf_cifrado END,
                telefone = CASE WHEN :telefoneInformado THEN :telefone ELSE telefone END,
                email = CASE WHEN :emailInformado THEN :email ELSE email END,
                consentimento = COALESCE(:consentimento, consentimento)
            WHERE id = :id
            """)
            .param("id", id)
            .param("nome", req.getNome().strip())
            .param("cpfInformado", req.isCpfInformado())
            .param("cpf", cpfCifrado)
            .param("telefoneInformado", req.isTelefoneInformado())
            .param("telefone", req.getTelefone())
            .param("emailInformado", req.isEmailInformado())
            .param("email", req.getEmail())
            .param("consentimento", req.getConsentimento())
            .update();
    }

    public void inativar(Integer id) {
        db.sql("UPDATE cliente SET ativo = FALSE WHERE id = :id").param("id", id).update();
    }
}
