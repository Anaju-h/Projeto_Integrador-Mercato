package br.senai.fatesg.comercioagil.venda;

import java.time.LocalDate;

import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import br.senai.fatesg.comercioagil.comum.excecao.ErroResposta;
import br.senai.fatesg.comercioagil.seguranca.UsuarioAutenticado;

@RestController
@RequestMapping("/vendas")
public class VendaController {
    private final VendaService service;

    public VendaController(VendaService service) {
        this.service = service;
    }

    @GetMapping
    public VendaDTO.Pagina listar(@RequestParam(defaultValue = "1") long pagina,
                                  @RequestParam(required = false) VendaDTO.Status status,
                                  @RequestParam(required = false) String busca,
                                  @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data,
                                  @AuthenticationPrincipal UsuarioAutenticado usuario) {
        var resultado = service.listar(pagina, status, busca, data);
        if (usuario != null && "ADMINISTRADOR".equals(usuario.getPerfil())) return resultado;
        // Totais e indicadores de faturamento são gerenciais: o operador recebe só a lista para consulta
        return new VendaDTO.Pagina(resultado.itens(), resultado.pagina(), resultado.paginas(), resultado.total(), null, null);
    }

    @GetMapping("/{id}")
    public VendaDTO.Detalhe detalhe(@PathVariable long id) {
        return service.detalhe(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public VendaDTO.Detalhe registrar(@Valid @RequestBody VendaDTO.Request req,
                                      @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return service.registrar(req, usuario.getId());
    }

    @PostMapping("/{id}/cancelar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cancelar(@PathVariable long id, @AuthenticationPrincipal UsuarioAutenticado usuario) {
        service.cancelar(id, usuario.getId());
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErroResposta formatoInvalido() {
        return ErroResposta.de(400, "Confira o formato dos dados da venda.");
    }
}
