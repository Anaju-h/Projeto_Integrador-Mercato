package br.senai.fatesg.comercioagil.alerta;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.senai.fatesg.comercioagil.comum.evento.DadosAlteradosEvent;
import br.senai.fatesg.comercioagil.comum.excecao.RegraNegocioException;

@Service
public class AlertaService {
    private static final Map<String, RegraParametro> REGRAS = Set.of(RegraParametro.values()).stream()
        .collect(Collectors.toUnmodifiableMap(Enum::name, r -> r));

    private final AlertaRepository repo;
    private final ApplicationEventPublisher eventos;

    public AlertaService(AlertaRepository repo, ApplicationEventPublisher eventos) {
        this.repo = repo;
        this.eventos = eventos;
    }

    @Transactional(readOnly = true)
    public List<AlertaDTO.Resposta> listar(boolean admin, String status) {
        if (!status.isBlank() && !"RESOLVIDO".equals(status)) {
            throw new RegraNegocioException("Informe RESOLVIDO para consultar o histórico.");
        }
        return repo.listar(admin, "RESOLVIDO".equals(status));
    }

    @Transactional
    public void mudarStatus(boolean admin, AlertaDTO.Mudanca req) {
        if (req.status() == AlertaDTO.Status.ATIVO) {
            throw new RegraNegocioException("Use VISTO ou RESOLVIDO para atualizar um alerta.");
        }
        var ids = new LinkedHashSet<>(req.ids());
        if (repo.bloquearVisiveis(ids, admin).size() != ids.size()) {
            throw new AccessDeniedException("Há alertas indisponíveis para o seu perfil.");
        }
        repo.mudarStatus(ids, req.status());
    }

    @Transactional(readOnly = true)
    public List<AlertaDTO.Parametro> parametros() {
        return repo.parametros(false);
    }

    @Transactional
    public void atualizarParametros(List<AlertaDTO.Alteracao> alteracoes) {
        if (alteracoes.isEmpty()) return;

        Map<String, BigDecimal> atuais = repo.parametros(true).stream()
            .collect(Collectors.toMap(AlertaDTO.Parametro::chave, AlertaDTO.Parametro::valor));
        Map<String, BigDecimal> validas = new LinkedHashMap<>();
        Map<String, String> erros = new LinkedHashMap<>();
        for (var alteracao : alteracoes) {
            String chave = alteracao == null || alteracao.chave() == null ? "" : alteracao.chave();
            var regra = REGRAS.get(chave);
            if (regra == null || !atuais.containsKey(chave)) {
                erros.put(chave.isBlank() ? "parametros" : chave, "Parâmetro desconhecido.");
            } else if (!regra.aceita(alteracao.valor())) {
                erros.put(chave, regra.mensagem());
            } else if (validas.putIfAbsent(chave, alteracao.valor()) != null) {
                erros.put(chave, "Envie o parâmetro apenas uma vez.");
            }
        }
        atuais.putAll(validas);
        if (RegraParametro.ABC_LIMITE_A.ler(atuais) >= RegraParametro.ABC_LIMITE_B.ler(atuais)) {
            erros.put("ABC_LIMITE_B", "O limite da classe B deve ser maior que o limite da classe A.");
        }
        if (!erros.isEmpty()) throw new RegraNegocioException("Confira os limites das regras.", erros);

        validas.forEach(repo::atualizarParametro);
        eventos.publishEvent(new DadosAlteradosEvent(DadosAlteradosEvent.Origem.PARAMETRO));
    }
}
