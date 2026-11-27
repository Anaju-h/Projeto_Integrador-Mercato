package br.senai.fatesg.comercioagil.inteligencia;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import br.senai.fatesg.comercioagil.alerta.AlertaDTO;
import br.senai.fatesg.comercioagil.alerta.AlertaRepository;

import static br.senai.fatesg.comercioagil.alerta.RegraParametro.*;

@Service
public class MotorDeAlertas {
    private static final Locale PT_BR = Locale.forLanguageTag("pt-BR");
    private static final java.time.format.DateTimeFormatter DIA_MES = java.time.format.DateTimeFormatter.ofPattern("dd/MM");
    private static final java.time.format.DateTimeFormatter MES_ANO = java.time.format.DateTimeFormatter.ofPattern("MMMM 'de' yyyy", PT_BR);

    private record Chave(TipoAlerta tipo, AlertaDTO.Referencia referencia, Integer referenciaId) {}

    private final AlertaRepository repo;

    public MotorDeAlertas(AlertaRepository repo) {
        this.repo = repo;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recalcular() {
        // O bloqueio dos parâmetros serializa os recálculos inclusive com várias instâncias da API.
        var parametros = repo.parametros(true).stream()
            .collect(Collectors.toMap(AlertaDTO.Parametro::chave, AlertaDTO.Parametro::valor));
        var hoje = repo.hoje();
        var inicioMes = hoje.withDayOfMonth(1);
        var recomendacoes = estoque(hoje, parametros);
        int mesesMedia = DESPESA_MESES_MEDIA.ler(parametros);
        var foraDoPadrao = new RegraDespesaForaDoPadrao(BigDecimal.valueOf(DESPESA_LIMITE_PERCENTUAL.ler(parametros)));
        recomendacoes.addAll(foraDoPadrao.avaliar(repo.despesasDoMes(inicioMes, hoje, mesesMedia)));
        recomendacoes.addAll(curvaAbc(inicioMes, hoje, parametros));
        sincronizar(recomendacoes);
    }

    private List<Recomendacao> estoque(LocalDate hoje, Map<String, BigDecimal> parametros) {
        var reposicao = new ArrayList<RegraReposicao.Entrada>();
        var ruptura = new ArrayList<RegraRiscoRuptura.Entrada>();
        int janela = MEDIA_MOVEL_DIAS.ler(parametros);
        LocalDate inicio = hoje.minusDays(janela - 1L);
        var vendas = repo.vendasDiarias(inicio, hoje).stream().collect(Collectors.groupingBy(
            AlertaRepository.VendaDia::produtoId,
            Collectors.toMap(AlertaRepository.VendaDia::dia, AlertaRepository.VendaDia::quantidade)));

        for (var produto : repo.produtosFisicos()) {
            var porDia = vendas.getOrDefault(produto.id(), Map.of());
            var serie = inicio.datesUntil(hoje.plusDays(1))
                .map(dia -> (int) Math.min(Integer.MAX_VALUE, porDia.getOrDefault(dia, 0L))).toList();
            double media = RegraRiscoRuptura.mediaMovel(serie, janela);
            reposicao.add(new RegraReposicao.Entrada(produto.id(), produto.descricao(),
                produto.estoqueAtual(), produto.estoqueMinimo(), media));
            ruptura.add(new RegraRiscoRuptura.Entrada(produto.id(), produto.descricao(), produto.estoqueAtual(), serie));
        }
        var resultados = new ArrayList<>(new RegraReposicao(REPOSICAO_DIAS_COBERTURA.ler(parametros)).avaliar(reposicao));
        resultados.addAll(new RegraRiscoRuptura(janela, RUPTURA_DIAS_LIMITE.ler(parametros)).avaliar(ruptura));
        return resultados;
    }

    private List<Recomendacao> curvaAbc(LocalDate inicio, LocalDate hoje, Map<String, BigDecimal> parametros) {
        int limiteA = ABC_LIMITE_A.ler(parametros);
        int limiteB = ABC_LIMITE_B.ler(parametros);
        var linhas = new ClassificacaoAbc(BigDecimal.valueOf(limiteA), BigDecimal.valueOf(limiteB))
            .classificar(repo.vendasDoMes(inicio, hoje));
        if (linhas.isEmpty()) return List.of();

        var prioritarios = linhas.stream().filter(linha -> linha.classe() == 'A').toList();
        var exemplos = prioritarios.stream().limit(3).map(ClassificacaoAbc.Linha::descricao).collect(Collectors.joining(", "));
        var total = linhas.stream().map(ClassificacaoAbc.Linha::valor).reduce(BigDecimal.ZERO, BigDecimal::add);
        var mes = YearMonth.from(hoje);
        return List.of(new Recomendacao(TipoAlerta.CURVA_ABC, mes.getYear() * 100 + mes.getMonthValue(),
            "Produtos prioritários na curva ABC de " + mes.format(MES_ANO),
            String.format(PT_BR, "%d produtos vendidos de %s a %s · valor bruto dos itens: %s",
                linhas.size(), inicio.format(DIA_MES), hoje.format(DIA_MES), Moeda.formatar(total)),
            "Produtos ordenados pelo valor vendido. Classe A se o percentual acumulado antes do produto for menor que "
                + limiteA + "%, B se for menor que " + limiteB + "% e C para os demais.",
            "Priorize o acompanhamento de " + prioritarios.size() + " produto(s) da classe A. Entre eles: " + exemplos + "."));
    }

    private void sincronizar(List<Recomendacao> recomendacoes) {
        var esperadas = recomendacoes.stream().collect(Collectors.toMap(MotorDeAlertas::chave, Function.identity()));
        var vistos = new HashMap<Chave, AlertaRepository.Pendente>();
        var resolver = new ArrayList<Long>();
        for (var pendente : repo.bloquearPendentes()) {
            var chave = new Chave(pendente.tipo(), pendente.referenciaTipo(), pendente.referenciaId());
            if (!esperadas.containsKey(chave) || vistos.putIfAbsent(chave, pendente) != null) {
                resolver.add(pendente.id());
            }
        }
        repo.mudarStatus(resolver, AlertaDTO.Status.RESOLVIDO);
        esperadas.forEach((chave, recomendacao) -> {
            var existente = vistos.get(chave);
            if (existente == null || mudou(existente, recomendacao)) {
                repo.gravar(existente == null ? null : existente.id(), chave.referencia(), recomendacao);
            }
        });
    }

    private static boolean mudou(AlertaRepository.Pendente anterior, Recomendacao novo) {
        return !anterior.titulo().equals(novo.titulo()) || !anterior.dadosEntrada().equals(novo.dadosEntrada())
            || !anterior.regra().equals(novo.regra()) || !anterior.resultado().equals(novo.resultado());
    }

    private static Chave chave(Recomendacao recomendacao) {
        var referencia = switch (recomendacao.tipo()) {
            case REPOSICAO, RISCO_RUPTURA -> AlertaDTO.Referencia.PRODUTO;
            case DESPESA_FORA_PADRAO -> AlertaDTO.Referencia.DESPESA;
            case CURVA_ABC -> AlertaDTO.Referencia.PERIODO;
        };
        return new Chave(recomendacao.tipo(), referencia, recomendacao.referenciaId());
    }
}
