package br.senai.fatesg.comercioagil.relatorio;

import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/relatorios")
public class RelatorioController {
    private final RelatorioService service;

    public RelatorioController(RelatorioService service) {
        this.service = service;
    }

    @GetMapping("/vendas")
    public RelatorioDTO.Vendas vendas(@RequestParam(defaultValue = "") String inicio,
                                      @RequestParam(defaultValue = "") String fim,
                                      @RequestParam(defaultValue = "DIA") String agrupamento) {
        return service.vendas(PeriodoConsulta.ler(inicio, fim), RelatorioDTO.Agrupamento.ler(agrupamento));
    }

    @GetMapping("/curva-abc")
    public List<RelatorioDTO.Abc> curvaAbc(@RequestParam(defaultValue = "") String inicio,
                                          @RequestParam(defaultValue = "") String fim) {
        return service.curvaAbc(PeriodoConsulta.ler(inicio, fim));
    }

    @GetMapping("/despesas")
    public List<RelatorioDTO.Despesa> despesas(@RequestParam(defaultValue = "") String inicio,
                                              @RequestParam(defaultValue = "") String fim) {
        return service.despesas(PeriodoConsulta.ler(inicio, fim));
    }

    @GetMapping("/resultado")
    public List<RelatorioDTO.Resultado> resultado(@RequestParam(defaultValue = "") String inicio,
                                                  @RequestParam(defaultValue = "") String fim) {
        return service.resultado(PeriodoConsulta.ler(inicio, fim));
    }
}
