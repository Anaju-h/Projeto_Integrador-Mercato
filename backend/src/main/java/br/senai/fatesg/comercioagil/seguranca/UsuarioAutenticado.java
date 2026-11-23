package br.senai.fatesg.comercioagil.seguranca;

import java.util.Collection;
import java.util.List;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import br.senai.fatesg.comercioagil.usuario.Usuario;

public class UsuarioAutenticado implements UserDetails {

    private final Usuario usuario;

    public UsuarioAutenticado(Usuario usuario) { this.usuario = usuario; }

    public Integer getId()    { return usuario.getId(); }
    public String getNome()   { return usuario.getNome(); }
    public String getPerfil() { return usuario.getPerfil().getNome(); }

    @Override public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + getPerfil()));
    }
    @Override public String getPassword() { return usuario.getSenhaHash(); }
    @Override public String getUsername() { return usuario.getEmail(); }
    @Override public boolean isEnabled()  { return Boolean.TRUE.equals(usuario.getAtivo()); }
}
