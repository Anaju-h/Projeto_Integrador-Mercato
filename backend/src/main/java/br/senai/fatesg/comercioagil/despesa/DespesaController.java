package br.senai.fatesg.comercioagil.despesa;

import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.List;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import br.senai.fatesg.comercioagil.categoria.CategoriaDTO;
import br.senai.fatesg.comercioagil.comum.excecao.ErroResposta;
import br.senai.fatesg.comercioagil.seguranca.UsuarioAutenticado;

@RestController
public class DespesaController {
    private final DespesaService despesas;
    private final CategoriaDespesaService categorias;

    public DespesaController(DespesaService despesas, CategoriaDespesaService categorias) {
        this.despesas = despesas;
        this.categorias = categorias;
    }

    @GetMapping("/despesas")
    public DespesaDTO.Mes listar(@RequestParam(required = false) String mes) {
        if (mes == null || mes.isBlank()) return despesas.listar(null);
        var referencia = YearMonth.parse(mes);
        if (referencia.getYear() < 1001 || referencia.getYear() > 9998) {
            throw new DateTimeParseException("Ano fora do intervalo", mes, 0);
        }
        return despesas.listar(referencia);
    }

    @PostMapping("/despesas")
    @ResponseStatus(HttpStatus.CREATED)
    public DespesaDTO.Item criar(@Valid @RequestBody DespesaDTO.Request req,
                                  @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return despesas.criar(req, usuario.getId());
    }

    @PutMapping("/despesas/{id}")
    public DespesaDTO.Item atualizar(@PathVariable long id, @Valid @RequestBody DespesaDTO.Request req) {
        return despesas.atualizar(id, req);
    }

    @DeleteMapping("/despesas/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable long id) {
        despesas.excluir(id);
    }

    @GetMapping("/categorias-despesa")
    public List<CategoriaDTO.Response> listarCategorias() {
        return categorias.listar();
    }

    @PostMapping("/categorias-despesa")
    @ResponseStatus(HttpStatus.CREATED)
    public CategoriaDTO.Response criarCategoria(@Valid @RequestBody CategoriaDTO.Request req) {
        return categorias.salvar(null, req);
    }

    @PutMapping("/categorias-despesa/{id}")
    public CategoriaDTO.Response atualizarCategoria(@PathVariable Integer id, @Valid @RequestBody CategoriaDTO.Request req) {
        return categorias.salvar(id, req);
    }

    @PatchMapping("/categorias-despesa/{id}/inativar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void inativarCategoria(@PathVariable Integer id) {
        categorias.inativar(id);
    }

    @ExceptionHandler({DateTimeParseException.class, HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErroResposta formatoInvalido() {
        return ErroResposta.de(400, "Confira o formato dos dados da despesa. Use AAAA-MM para o mês.");
    }
}
