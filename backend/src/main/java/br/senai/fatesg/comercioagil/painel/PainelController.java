package br.senai.fatesg.comercioagil.painel;

import org.springframework.web.bind.annotation.*;

import br.senai.fatesg.comercioagil.relatorio.PeriodoConsulta;

@RestController
@RequestMapping("/painel")
public class PainelController {
    private final PainelService service;

    public PainelController(PainelService service) {
        this.service = service;
    }

    @GetMapping
    public PainelService.Resposta consultar(@RequestParam(defaultValue = "") String inicio,
                                            @RequestParam(defaultValue = "") String fim) {
        return service.consultar(PeriodoConsulta.ler(inicio, fim));
    }
}
