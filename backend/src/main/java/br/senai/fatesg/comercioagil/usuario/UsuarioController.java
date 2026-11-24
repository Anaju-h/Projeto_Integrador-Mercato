package br.senai.fatesg.comercioagil.usuario;

import java.time.LocalDateTime;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import br.senai.fatesg.comercioagil.seguranca.UsuarioAutenticado;

@RestController
@RequestMapping("/usuarios")
public class UsuarioController {
    private static final String PERFIS = "ADMINISTRADOR|OPERADOR";
    private static final String SENHA = "(?s)(?=.*[A-Za-z])(?=.*[0-9]).{8,}";
    private static final String SENHA_INVALIDA = "Use pelo menos 8 caracteres, com letras e números.";

    public record Cadastro(
        @NotBlank @Size(max = 100) @Pattern(regexp = "(?s)\\s*\\S.{1,}\\S\\s*") String nome,
        @NotBlank @Email @Size(max = 150) String email,
        @NotBlank @Pattern(regexp = PERFIS) String perfil,
        @NotBlank @Pattern(regexp = SENHA, message = SENHA_INVALIDA) String senha) {}

    public record Edicao(
        @NotBlank @Size(max = 100) @Pattern(regexp = "(?s)\\s*\\S.{1,}\\S\\s*") String nome,
        @NotBlank @Email @Size(max = 150) String email,
        @NotBlank @Pattern(regexp = PERFIS) String perfil) {}

    public record Senha(@NotBlank @Pattern(regexp = SENHA, message = SENHA_INVALIDA) String senha) {}

    public record Resposta(Integer id, String nome, String email, String perfil, Boolean ativo,
                           LocalDateTime ultimoAcesso, LocalDateTime criadoEm) {}

    private final UsuarioService service;

    public UsuarioController(UsuarioService service) {
        this.service = service;
    }

    @GetMapping
    public List<Resposta> listar() {
        return service.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Resposta criar(@AuthenticationPrincipal UsuarioAutenticado autor, @Valid @RequestBody Cadastro req) {
        return service.criar(autor.getId(), req.nome(), req.email(), req.perfil(), req.senha());
    }

    @PutMapping("/{id}")
    public Resposta atualizar(@AuthenticationPrincipal UsuarioAutenticado autor, @PathVariable Integer id,
                             @Valid @RequestBody Edicao req) {
        return service.atualizar(autor.getId(), id, req.nome(), req.email(), req.perfil());
    }

    @PatchMapping("/{id}/senha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void redefinirSenha(@AuthenticationPrincipal UsuarioAutenticado autor, @PathVariable Integer id,
                               @Valid @RequestBody Senha req) {
        service.redefinirSenha(autor.getId(), id, req.senha());
    }

    @PatchMapping("/{id}/inativar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void inativar(@AuthenticationPrincipal UsuarioAutenticado autor, @PathVariable Integer id) {
        service.alterarAtivo(autor.getId(), id, false);
    }

    @PatchMapping("/{id}/reativar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reativar(@AuthenticationPrincipal UsuarioAutenticado autor, @PathVariable Integer id) {
        service.alterarAtivo(autor.getId(), id, true);
    }
}
