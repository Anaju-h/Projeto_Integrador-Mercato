package br.senai.fatesg.comercioagil.seguranca;

import java.io.IOException;
import java.util.Arrays;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/** Lê o JWT do cookie HttpOnly e autentica a requisição. */
@Component
public class JwtCookieFilter extends OncePerRequestFilter {

    private final JwtService jwt;
    private final UsuarioDetailsService usuarios;

    public JwtCookieFilter(JwtService jwt, UsuarioDetailsService usuarios) {
        this.jwt = jwt;
        this.usuarios = usuarios;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        if (req.getCookies() != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            Arrays.stream(req.getCookies())
                .filter(c -> jwt.nomeCookie().equals(c.getName()))
                .findFirst()
                .map(c -> jwt.validarEObterId(c.getValue()))
                .flatMap(usuarios::buscarAtivoPorId)
                .ifPresent(u -> SecurityContextHolder.getContext().setAuthentication(
                    new UsernamePasswordAuthenticationToken(u, null, u.getAuthorities())));
        }
        chain.doFilter(req, res);
    }
}
