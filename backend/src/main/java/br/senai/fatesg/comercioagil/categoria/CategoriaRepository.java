package br.senai.fatesg.comercioagil.categoria;

import java.util.List;
import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface CategoriaRepository extends JpaRepository<Categoria, Integer> {
    @Lock(LockModeType.PESSIMISTIC_READ)
    @Query("select c from Categoria c where c.id = :id")
    Optional<Categoria> bloquearPorId(Integer id);
    boolean existsByNomeIgnoreCase(String nome);
    boolean existsByNomeIgnoreCaseAndIdNot(String nome, Integer id);
    List<Categoria> findByAtivoTrueOrderByNome();
}
