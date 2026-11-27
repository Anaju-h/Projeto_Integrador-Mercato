package br.senai.fatesg.comercioagil.relatorio;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.senai.fatesg.comercioagil.inteligencia.ClassificacaoAbc;

@Service
@Transactional(readOnly = true)
public class RelatorioService {
    private final RelatorioRepository repo;

    public RelatorioService(RelatorioRepository repo) {
        this.repo = repo;
    }

    public RelatorioDTO.Vendas vendas(PeriodoConsulta periodo, RelatorioDTO.Agrupamento agrupamento) {
        return new RelatorioDTO.Vendas(repo.vendas(periodo, agrupamento), repo.pagamentos(periodo));
    }

    public List<RelatorioDTO.Abc> curvaAbc(PeriodoConsulta periodo) {
        var vendidos = repo.produtosVendidos(periodo);
        if (vendidos.isEmpty()) return List.of();

        var limiteA = repo.parametro("ABC_LIMITE_A", BigDecimal.valueOf(80));
        var limiteB = repo.parametro("ABC_LIMITE_B", BigDecimal.valueOf(95));
        var entradas = vendidos.stream().map(p -> new ClassificacaoAbc.Entrada(p.produtoId(), p.descricao(), p.valor())).toList();
        var classes = new ClassificacaoAbc(limiteA, limiteB).classificar(entradas).stream()
            .collect(Collectors.toMap(ClassificacaoAbc.Linha::produtoId, Function.identity()));

        return vendidos.stream().map(p -> {
            var classe = classes.get(p.produtoId());
            return new RelatorioDTO.Abc(p.produtoId(), p.codigo(), p.descricao(), p.categoria(), p.quantidade(), p.valor(),
                classe == null ? BigDecimal.ZERO : classe.percentual(),
                classe == null ? BigDecimal.ZERO : classe.percentualAcumulado(), classe == null ? 'C' : classe.classe());
        }).toList();
    }

    public List<RelatorioDTO.Despesa> despesas(PeriodoConsulta periodo) {
        return repo.despesas(periodo);
    }

    public List<RelatorioDTO.Resultado> resultado(PeriodoConsulta periodo) {
        var porMes = repo.resultados(periodo).stream().collect(Collectors.toMap(RelatorioDTO.Resultado::mes, Function.identity()));
        var linhas = new ArrayList<RelatorioDTO.Resultado>();
        var fim = YearMonth.from(periodo.fim());
        for (var mes = YearMonth.from(periodo.inicio()); !mes.isAfter(fim); mes = mes.plusMonths(1)) {
            String chave = mes.toString();
            linhas.add(porMes.getOrDefault(chave, new RelatorioDTO.Resultado(chave, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO)));
        }
        return linhas;
    }
}
