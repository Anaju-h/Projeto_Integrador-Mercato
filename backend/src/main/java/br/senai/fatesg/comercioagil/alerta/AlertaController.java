package br.senai.fatesg.comercioagil.alerta;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import br.senai.fatesg.comercioagil.comum.excecao.ErroResposta;
import br.senai.fatesg.comercioagil.seguranca.UsuarioAutenticado;

@RestController
public class AlertaController {
    private final AlertaService service;

    public AlertaController(AlertaService service) {
        this.service = service;
    }

    @GetMapping("/alertas")
    public List<AlertaDTO.Resposta> listar(@RequestParam(defaultValue = "") String status,
                                          @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return service.listar(ehAdmin(usuario), status);
    }

    @PatchMapping("/alertas/status")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void mudarStatus(@Valid @RequestBody AlertaDTO.Mudanca req, @AuthenticationPrincipal UsuarioAutenticado usuario) {
        service.mudarStatus(ehAdmin(usuario), req);
    }

    @GetMapping("/parametros")
    @PreAuthorize("hasRole('ADMINISTRADOR')")
    public List<AlertaDTO.Parametro> parametros() {
        return service.parametros();
    }

    @PutMapping("/parametros")
    @PreAuthorize("hasRole('ADMINISTRADOR')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void atualizarParametros(@RequestBody List<AlertaDTO.Alteracao> alteracoes) {
        service.atualizarParametros(alteracoes);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErroResposta formatoInvalido() {
        return ErroResposta.de(400, "Confira o formato dos alertas ou parâmetros enviados.");
    }

    private static boolean ehAdmin(UsuarioAutenticado usuario) {
        return "ADMINISTRADOR".equals(usuario.getPerfil());
    }
}
