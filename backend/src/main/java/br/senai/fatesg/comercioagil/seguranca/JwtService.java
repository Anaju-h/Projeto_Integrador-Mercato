package br.senai.fatesg.comercioagil.seguranca;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;

import javax.crypto.SecretKey;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    private final SecretKey chave;
    private final Duration validade;
    private final String nomeCookie;
    private final boolean cookieSeguro;

    public JwtService(@Value("${app.jwt.segredo}") String segredo,
                      @Value("${app.jwt.expiracao-minutos}") long minutos,
                      @Value("${app.jwt.cookie}") String nomeCookie,
                      @Value("${app.jwt.cookie-seguro}") boolean cookieSeguro) {
        this.chave = Keys.hmacShaKeyFor(segredo.getBytes(StandardCharsets.UTF_8));
        this.validade = Duration.ofMinutes(minutos);
        this.nomeCookie = nomeCookie;
        this.cookieSeguro = cookieSeguro;
    }

    public String gerarToken(UsuarioAutenticado usuario) {
        Instant agora = Instant.now();
        return Jwts.builder()
            .subject(usuario.getId().toString())
            .claim("perfil", usuario.getPerfil())
            .issuedAt(Date.from(agora))
            .expiration(Date.from(agora.plus(validade)))
            .signWith(chave)
            .compact();
    }

    /** @return ID do usuário, ou null se o token for inválido ou expirado */
    public Integer validarEObterId(String token) {
        try {
            String id = Jwts.parser().verifyWith(chave).build().parseSignedClaims(token).getPayload().getSubject();
            return Integer.valueOf(id);
        } catch (JwtException | IllegalArgumentException e) {
            return null;
        }
    }

    public String nomeCookie() { return nomeCookie; }

    public ResponseCookie criarCookie(String token) { return cookie(token, validade); }

    public ResponseCookie apagarCookie() { return cookie("", Duration.ZERO); }

    private ResponseCookie cookie(String valor, Duration idade) {
        return ResponseCookie.from(nomeCookie, valor)
            .httpOnly(true).secure(cookieSeguro).sameSite("Strict").path("/").maxAge(idade).build();
    }
}
