package br.senai.fatesg.comercioagil.seguranca;

import java.util.Optional;

import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import br.senai.fatesg.comercioagil.usuario.UsuarioRepository;

@Service
public class UsuarioDetailsService implements UserDetailsService {

    private final UsuarioRepository repo;

    public UsuarioDetailsService(UsuarioRepository repo) { this.repo = repo; }

    @Override
    public UsuarioAutenticado loadUserByUsername(String email) {
        return buscarAtivo(email).orElseThrow(() -> new UsernameNotFoundException(email));
    }

    public Optional<UsuarioAutenticado> buscarAtivo(String email) {
        return repo.findByEmailIgnoreCase(email)
            .filter(u -> Boolean.TRUE.equals(u.getAtivo()))
            .map(UsuarioAutenticado::new);
    }

    public Optional<UsuarioAutenticado> buscarAtivoPorId(Integer id) {
        return repo.findById(id)
            .filter(u -> Boolean.TRUE.equals(u.getAtivo()))
            .map(UsuarioAutenticado::new);
    }
}
