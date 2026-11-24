package br.senai.fatesg.comercioagil.cliente;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import br.senai.fatesg.comercioagil.seguranca.UsuarioAutenticado;

@RestController
@RequestMapping("/clientes")
public class ClienteController {
    private final ClienteService service;

    public ClienteController(ClienteService service) {
        this.service = service;
    }

    @GetMapping
    public List<ClienteDTO.Response> listar(@AuthenticationPrincipal UsuarioAutenticado usuario) {
        return service.listar(ehAdmin(usuario));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ClienteDTO.Response criar(@Valid @RequestBody ClienteDTO.Request req,
                                     @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return service.criar(req, ehAdmin(usuario));
    }

    @PutMapping("/{id}")
    public ClienteDTO.Response atualizar(@PathVariable Integer id, @Valid @RequestBody ClienteDTO.Request req,
                                         @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return service.atualizar(id, req, ehAdmin(usuario));
    }

    @PatchMapping("/{id}/inativar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void inativar(@PathVariable Integer id) {
        service.inativar(id);
    }

    private static boolean ehAdmin(UsuarioAutenticado usuario) {
        return "ADMINISTRADOR".equals(usuario.getPerfil());
    }
}
