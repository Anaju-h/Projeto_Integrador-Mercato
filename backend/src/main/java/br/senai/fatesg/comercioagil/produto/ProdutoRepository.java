package br.senai.fatesg.comercioagil.produto;

import java.util.List;
import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface ProdutoRepository extends JpaRepository<Produto, Integer> {
    interface EntradaCatalogo {
        Integer getId();
        String getDescricao();
        String getCodigo();
    }

    @Query("select p.id as id, p.descricao as descricao, p.codigo as codigo from Produto p where p.ativo = true")
    List<EntradaCatalogo> carregarCatalogoAtivo();

    @Query("""
        select p from Produto p join fetch p.categoria left join fetch p.fornecedor
        where p.ativo = true order by p.descricao, p.id
        """)
    List<Produto> listarAtivos();

    @Query("""
        select p from Produto p join fetch p.categoria left join fetch p.fornecedor
        where p.ativo = true and p.id in :ids
        """)
    List<Produto> listarAtivosPorIds(List<Integer> ids);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Produto p where p.id = :id")
    Optional<Produto> bloquearPorId(Integer id);
}
