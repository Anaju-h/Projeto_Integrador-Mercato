package br.senai.fatesg.comercioagil.despesa;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.senai.fatesg.comercioagil.comum.evento.DadosAlteradosEvent;
import br.senai.fatesg.comercioagil.comum.excecao.RecursoNaoEncontradoException;
import br.senai.fatesg.comercioagil.comum.excecao.RegraNegocioException;
import br.senai.fatesg.comercioagil.fornecedor.FornecedorRepository;
import br.senai.fatesg.comercioagil.inteligencia.Recomendacao;
import br.senai.fatesg.comercioagil.inteligencia.RegraDespesaForaDoPadrao;

@Service
public class DespesaService {
    private final DespesaRepository repo;
    private final FornecedorRepository fornecedores;
    private final ApplicationEventPublisher eventos;

    public DespesaService(DespesaRepository repo, FornecedorRepository fornecedores, ApplicationEventPublisher eventos) {
        this.repo = repo;
        this.fornecedores = fornecedores;
        this.eventos = eventos;
    }

    @Transactional(readOnly = true)
    public DespesaDTO.Mes listar(YearMonth mes) {
        var referencia = mes == null ? YearMonth.from(repo.hoje()) : mes;
        var inicio = referencia.atDay(1);
        var fim = referencia.plusMonths(1).atDay(1);
        int meses = Math.max(1, repo.parametro("DESPESA_MESES_MEDIA", BigDecimal.valueOf(3)).intValue());
        var limite = repo.parametro("DESPESA_LIMITE_PERCENTUAL", BigDecimal.valueOf(25));
        var entradas = repo.consultarCategorias(inicio, fim, meses);
        var sinalizadas = new RegraDespesaForaDoPadrao(limite).avaliar(entradas).stream()
            .map(Recomendacao::referenciaId).collect(Collectors.toSet());
        var categorias = entradas.stream().map(c -> new DespesaDTO.Categoria(c.categoriaId(), c.categoria(),
            c.totalMesAtual(), c.mediaHistorica(), sinalizadas.contains(c.categoriaId()))).toList();
        return new DespesaDTO.Mes(repo.listar(inicio, fim), repo.total(inicio.minusMonths(1), inicio), categorias);
    }

    @Transactional
    public DespesaDTO.Item criar(DespesaDTO.Request req, Integer usuarioId) {
        validar(req, new DespesaRepository.Vinculos(null, null));
        long id = repo.criar(req, usuarioId);
        publicar();
        return repo.consultar(id);
    }

    @Transactional
    public DespesaDTO.Item atualizar(long id, DespesaDTO.Request req) {
        var anterior = repo.bloquearDespesa(id).orElseThrow(() -> new RecursoNaoEncontradoException("Despesa", id));
        validar(req, anterior);
        repo.atualizar(id, req);
        publicar();
        return repo.consultar(id);
    }

    @Transactional
    public void excluir(long id) {
        if (!repo.excluir(id)) throw new RecursoNaoEncontradoException("Despesa", id);
        publicar();
    }

    private void validar(DespesaDTO.Request req, DespesaRepository.Vinculos anterior) {
        if (req.descricao().strip().length() < 3) {
            throw erro("descricao", "Descreva a despesa com pelo menos 3 caracteres.");
        }
        if (req.data().isBefore(java.time.LocalDate.of(1000, 1, 1)) || req.data().isAfter(repo.hoje())) {
            throw erro("data", "Informe uma data válida que não esteja no futuro.");
        }
        if (!Objects.equals(anterior.categoriaId(), req.categoriaId()) && repo.bloquearCategoria(req.categoriaId())
                .filter(c -> Boolean.TRUE.equals(c.ativo())).isEmpty()) {
            throw erro("categoriaId", "Escolha uma categoria ativa.");
        }
        if (req.fornecedorId() != null && !Objects.equals(anterior.fornecedorId(), req.fornecedorId())
                && fornecedores.bloquearPorId(req.fornecedorId()).filter(f -> f.isAtivo()).isEmpty()) {
            throw erro("fornecedorId", "Escolha um fornecedor ativo.");
        }
    }

    private void publicar() {
        eventos.publishEvent(new DadosAlteradosEvent(DadosAlteradosEvent.Origem.DESPESA));
    }

    private static RegraNegocioException erro(String campo, String mensagem) {
        return new RegraNegocioException(mensagem, Map.of(campo, mensagem));
    }
}
