package br.senai.fatesg.comercioagil.usuario;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UsuarioRepository extends JpaRepository<Usuario, Integer> {
    Optional<Usuario> findByEmailIgnoreCase(String email);
    boolean existsByPerfilNomeAndAtivoTrue(String perfil);
    long countByPerfilNomeAndAtivoTrue(String perfil);
}
