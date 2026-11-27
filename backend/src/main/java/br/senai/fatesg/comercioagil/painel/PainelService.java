package br.senai.fatesg.comercioagil.painel;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.senai.fatesg.comercioagil.relatorio.PeriodoConsulta;
import br.senai.fatesg.comercioagil.relatorio.RelatorioRepository;
import br.senai.fatesg.comercioagil.relatorio.RelatorioService;

@Service
public class PainelService {
    public record MaisVendido(int produtoId, String descricao, long quantidade, BigDecimal valor,
                             BigDecimal percentual, char classe) {}
    public record Resposta(BigDecimal faturamento, BigDecimal faturamentoVariacao, long vendas, BigDecimal vendasVariacao,
                           BigDecimal ticketMedio, BigDecimal despesas, long lancamentosDespesa,
                           List<RelatorioRepository.EstoqueBaixo> abaixoDoMinimo,
                           List<RelatorioRepository.VendaDiaria> serieDiaria, List<MaisVendido> maisVendidos) {}

    private final RelatorioRepository repo;
    private final RelatorioService relatorios;

    public PainelService(RelatorioRepository repo, RelatorioService relatorios) {
        this.repo = repo;
        this.relatorios = relatorios;
    }

    @Transactional(readOnly = true)
    public Resposta consultar(PeriodoConsulta p) {
        var atual = repo.totalVendas(p);
        long dias = ChronoUnit.DAYS.between(p.inicio(), p.fimExclusivo());
        var anteriorInicio = p.inicio().minusDays(dias);
        var anterior = anteriorInicio.getYear() < 1000 ? new RelatorioRepository.VendaTotal(BigDecimal.ZERO, 0)
            : repo.totalVendas(new PeriodoConsulta(anteriorInicio, p.inicio().minusDays(1)));
        var despesas = repo.totalDespesas(p);
        var ticketMedio = atual.vendas() == 0 ? BigDecimal.ZERO
            : atual.faturamento().divide(BigDecimal.valueOf(atual.vendas()), 2, RoundingMode.HALF_UP);
        var top = relatorios.curvaAbc(p).stream().limit(5).map(item -> new MaisVendido(item.produtoId(),
            item.descricao(), item.quantidade(), item.valor(), item.percentual(), item.classe())).toList();
        return new Resposta(atual.faturamento(), variacao(atual.faturamento(), anterior.faturamento()),
            atual.vendas(), variacao(BigDecimal.valueOf(atual.vendas()), BigDecimal.valueOf(anterior.vendas())),
            ticketMedio, despesas.despesas(), despesas.lancamentosDespesa(), repo.estoqueBaixo(), serie(p.fim()), top);
    }

    private List<RelatorioRepository.VendaDiaria> serie(LocalDate fim) {
        var inicio = fim.minusDays(29);
        var primeiroDiaConsultavel = inicio.getYear() < 1000 ? LocalDate.of(1000, 1, 1) : inicio;
        var porDia = repo.vendasDiarias(new PeriodoConsulta(primeiroDiaConsultavel, fim)).stream()
            .collect(Collectors.toMap(RelatorioRepository.VendaDiaria::data, Function.identity()));
        return inicio.datesUntil(fim.plusDays(1)).map(dia -> porDia.getOrDefault(dia,
            new RelatorioRepository.VendaDiaria(dia, BigDecimal.ZERO, 0))).toList();
    }

    private static BigDecimal variacao(BigDecimal atual, BigDecimal anterior) {
        return anterior.signum() == 0 ? null : atual.subtract(anterior).movePointRight(2)
            .divide(anterior, 0, RoundingMode.HALF_UP);
    }
}
