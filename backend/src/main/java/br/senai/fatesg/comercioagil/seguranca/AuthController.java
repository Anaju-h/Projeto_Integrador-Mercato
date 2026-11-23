package br.senai.fatesg.comercioagil.seguranca;

import java.time.LocalDateTime;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import br.senai.fatesg.comercioagil.comum.excecao.ErroResposta;
import br.senai.fatesg.comercioagil.usuario.UsuarioRepository;

@RestController
@RequestMapping("/auth")
public class AuthController {

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String senha) {}
    public record SessaoResponse(Integer id, String nome, String email, String perfil) {}

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthController(UsuarioRepository usuarios, PasswordEncoder encoder, JwtService jwt) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    @PostMapping("/login")
    @Transactional
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {
        var usuario = usuarios.findByEmailIgnoreCase(req.email())
            .filter(u -> Boolean.TRUE.equals(u.getAtivo()))
            .filter(u -> encoder.matches(req.senha(), u.getSenhaHash()))
            .orElse(null);
        if (usuario == null) {
            // mensagem única: não revela se o e-mail existe (OWASP A07)
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ErroResposta.de(401, "E-mail ou senha incorretos."));
        }
        usuario.setUltimoAcesso(LocalDateTime.now());
        var autenticado = new UsuarioAutenticado(usuario);
        return ResponseEntity.ok()
            .header(HttpHeaders.SET_COOKIE, jwt.criarCookie(jwt.gerarToken(autenticado)).toString())
            .body(sessao(autenticado));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, jwt.apagarCookie().toString()).build();
    }

    @GetMapping("/me")
    public SessaoResponse me(@AuthenticationPrincipal UsuarioAutenticado u) { return sessao(u); }

    private SessaoResponse sessao(UsuarioAutenticado u) {
        return new SessaoResponse(u.getId(), u.getNome(), u.getUsername(), u.getPerfil());
    }
}
