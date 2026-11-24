package br.senai.fatesg.comercioagil.estoque;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import br.senai.fatesg.comercioagil.seguranca.UsuarioAutenticado;

@RestController
public class EstoqueController {
    private final EstoqueService service;

    public EstoqueController(EstoqueService service) {
        this.service = service;
    }

    @GetMapping("/produtos/{id}/movimentacoes")
    public List<EstoqueDTO.Movimentacao> listar(@PathVariable Integer id) {
        return service.listar(id);
    }

    @PostMapping("/estoque/movimentacoes")
    @ResponseStatus(HttpStatus.CREATED)
    public EstoqueDTO.Movimentacao registrar(@Valid @RequestBody EstoqueDTO.Request req,
                                             @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return service.registrar(req, usuario.getId());
    }
}
