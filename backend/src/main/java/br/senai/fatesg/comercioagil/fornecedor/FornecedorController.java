package br.senai.fatesg.comercioagil.fornecedor;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/fornecedores")
public class FornecedorController {
    private final FornecedorService service;

    public FornecedorController(FornecedorService service) {
        this.service = service;
    }

    @GetMapping
    public List<FornecedorDTO.Response> listar() {
        return service.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public FornecedorDTO.Response criar(@Valid @RequestBody FornecedorDTO.Request req) {
        return service.criar(req);
    }

    @PutMapping("/{id}")
    public FornecedorDTO.Response atualizar(@PathVariable Integer id, @Valid @RequestBody FornecedorDTO.Request req) {
        return service.atualizar(id, req);
    }

    @PatchMapping("/{id}/inativar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void inativar(@PathVariable Integer id) {
        service.inativar(id);
    }
}
