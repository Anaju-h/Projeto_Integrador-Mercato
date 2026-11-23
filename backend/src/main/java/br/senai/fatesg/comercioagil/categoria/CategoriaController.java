package br.senai.fatesg.comercioagil.categoria;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/categorias")
public class CategoriaController {

    private final CategoriaService service;

    public CategoriaController(CategoriaService service) { this.service = service; }

    @GetMapping
    public List<CategoriaDTO.Response> listar() { return service.listarAtivas(); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoriaDTO.Response criar(@Valid @RequestBody CategoriaDTO.Request req) { return service.criar(req); }

    @PutMapping("/{id}")
    public CategoriaDTO.Response atualizar(@PathVariable Integer id, @Valid @RequestBody CategoriaDTO.Request req) {
        return service.atualizar(id, req);
    }

    @PatchMapping("/{id}/inativar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void inativar(@PathVariable Integer id) { service.inativar(id); }
}
