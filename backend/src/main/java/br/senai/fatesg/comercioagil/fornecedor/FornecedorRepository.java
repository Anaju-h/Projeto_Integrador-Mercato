package br.senai.fatesg.comercioagil.fornecedor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface FornecedorRepository extends JpaRepository<Fornecedor, Integer> {
    interface Resumo {
        Integer getId();
        String getRazaoSocial();
        String getCnpj();
        String getContato();
        String getTelefone();
        String getEmail();
        long getQuantidadeProdutos();
        BigDecimal getComprasNoMes();
    }

    String CONSULTA_RESUMO = """
        SELECT f.id, f.razao_social AS razaoSocial, f.cnpj, f.contato, f.telefone, f.email,
               (SELECT COUNT(*) FROM produto p WHERE p.fornecedor_id = f.id AND p.ativo) AS quantidadeProdutos,
               (SELECT COALESCE(SUM(d.valor), 0) FROM despesa d
                WHERE d.fornecedor_id = f.id
                  AND d.data_despesa >= DATE_FORMAT(CURRENT_DATE, '%Y-%m-01')
                  AND d.data_despesa < DATE_ADD(LAST_DAY(CURRENT_DATE), INTERVAL 1 DAY)) AS comprasNoMes
        FROM fornecedor f
        """;

    @Query(value = CONSULTA_RESUMO + "WHERE f.ativo ORDER BY f.razao_social, f.id", nativeQuery = true)
    List<Resumo> listarAtivos();

    @Query(value = CONSULTA_RESUMO + "WHERE f.id = :id", nativeQuery = true)
    Resumo consultarResumo(Integer id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT f FROM Fornecedor f WHERE f.id = :id")
    Optional<Fornecedor> bloquearPorId(Integer id);

    @Modifying
    @Query(value = "UPDATE produto SET fornecedor_id = NULL WHERE fornecedor_id = :id", nativeQuery = true)
    void desvincularProdutos(Integer id);
}
