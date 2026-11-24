package br.senai.fatesg.comercioagil.produto;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/produtos")
public class ProdutoController {
    private final ProdutoService service;

    public ProdutoController(ProdutoService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProdutoDTO.Response> listar() {
        return service.listar();
    }

    @GetMapping("/busca")
    public List<ProdutoDTO.Response> buscar(@RequestParam(defaultValue = "") String prefixo) {
        return service.buscarPorPrefixo(prefixo);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProdutoDTO.Response criar(@Valid @RequestBody ProdutoDTO.Request req) {
        return service.salvar(null, req);
    }

    @PutMapping("/{id}")
    public ProdutoDTO.Response atualizar(@PathVariable Integer id, @Valid @RequestBody ProdutoDTO.Request req) {
        return service.salvar(id, req);
    }

    @PatchMapping("/{id}/inativar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void inativar(@PathVariable Integer id) {
        service.inativar(id);
    }
}
