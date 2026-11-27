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
        boolean admin = ehAdmin(usuario);
        return service.listar(admin).stream().map(c -> paraPerfil(c, admin)).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ClienteDTO.Response criar(@Valid @RequestBody ClienteDTO.Request req,
                                     @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return paraPerfil(service.criar(req, ehAdmin(usuario)), ehAdmin(usuario));
    }

    @PutMapping("/{id}")
    public ClienteDTO.Response atualizar(@PathVariable Integer id, @Valid @RequestBody ClienteDTO.Request req,
                                         @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return paraPerfil(service.atualizar(id, req, ehAdmin(usuario)), ehAdmin(usuario));
    }

    @PatchMapping("/{id}/inativar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void inativar(@PathVariable Integer id) {
        service.inativar(id);
    }

    /** Quanto o cliente já comprou é informação gerencial: o operador recebe sem os valores. */
    private static ClienteDTO.Response paraPerfil(ClienteDTO.Response c, boolean admin) {
        if (admin) return c;
        return new ClienteDTO.Response(c.id(), c.nome(), c.cpf(), c.telefone(), c.email(), c.consentimento(),
            null, c.ultimaCompra(), null);
    }

    private static boolean ehAdmin(UsuarioAutenticado usuario) {
        return "ADMINISTRADOR".equals(usuario.getPerfil());
    }
}
