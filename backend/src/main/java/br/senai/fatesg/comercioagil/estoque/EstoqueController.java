package br.senai.fatesg.comercioagil.estoque;

import java.time.LocalDate;
import java.util.List;

import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import br.senai.fatesg.comercioagil.comum.excecao.ErroResposta;
import br.senai.fatesg.comercioagil.seguranca.UsuarioAutenticado;

@RestController
public class EstoqueController {
    private final EstoqueService service;

    public EstoqueController(EstoqueService service) {
        this.service = service;
    }

    @GetMapping("/produtos/{id}/movimentacoes")
    public List<EstoqueDTO.Movimentacao> listar(
            @PathVariable Integer id,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate de,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate ate) {
        return service.listar(id, de, ate);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErroResposta parametroInvalido(MethodArgumentTypeMismatchException erro) {
        String mensagem = "id".equals(erro.getName())
            ? "Informe um código de produto válido."
            : "Informe a data no formato AAAA-MM-DD.";
        return ErroResposta.de(400, mensagem);
    }

    @PostMapping("/estoque/movimentacoes")
    @ResponseStatus(HttpStatus.CREATED)
    public EstoqueDTO.Movimentacao registrar(@Valid @RequestBody EstoqueDTO.Request req,
                                             @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return service.registrar(req, usuario.getId());
    }
}
