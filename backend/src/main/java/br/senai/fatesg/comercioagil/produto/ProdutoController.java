package br.senai.fatesg.comercioagil.produto;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import br.senai.fatesg.comercioagil.seguranca.UsuarioAutenticado;

@RestController
@RequestMapping("/produtos")
public class ProdutoController {
    private final ProdutoService service;

    public ProdutoController(ProdutoService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProdutoDTO.Response> listar(@AuthenticationPrincipal UsuarioAutenticado usuario) {
        return semCustoParaOperador(service.listar(), usuario);
    }

    @GetMapping("/busca")
    public List<ProdutoDTO.Response> buscar(@RequestParam(defaultValue = "") String prefixo,
                                            @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return semCustoParaOperador(service.buscarPorPrefixo(prefixo), usuario);
    }

    /** Números da árvore AVL do catálogo (altura, rotações, comparações da última busca). */
    @GetMapping("/indice")
    public CatalogoProdutos.Estatisticas indice() {
        return service.estatisticasDoCatalogo();
    }

    /** Custo e fornecedor são informações gerenciais (RN05): o operador recebe os produtos sem eles. */
    private static List<ProdutoDTO.Response> semCustoParaOperador(List<ProdutoDTO.Response> lista, UsuarioAutenticado usuario) {
        if (usuario != null && "ADMINISTRADOR".equals(usuario.getPerfil())) return lista;
        return lista.stream().map(p -> new ProdutoDTO.Response(p.id(), p.codigo(), p.descricao(), p.tipo(), p.categoriaId(),
            p.categoria(), null, null, p.precoVenda(), null, p.estoqueAtual(), p.estoqueMinimo(), p.ativo())).toList();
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
