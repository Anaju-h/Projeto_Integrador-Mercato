package br.senai.fatesg.comercioagil.inteligencia;

import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionalEventListener;

import br.senai.fatesg.comercioagil.comum.evento.DadosAlteradosEvent;

/**
 * Orquestra as regras inteligentes e mantém a tabela `alerta` atualizada.
 *
 * A FAZER (ver issues "Funções inteligentes" e "Alertas recalculados"):
 *  1. Ler os limites da tabela `parametro`.
 *  2. Montar as entradas com JdbcTemplate (vw_produto_estoque, fn_media_vendas_diaria,
 *     vw_vendas_produto_dia, fn_media_despesa_categoria).
 *  3. Executar RegraReposicao, RegraRiscoRuptura, RegraDespesaForaDoPadrao e ClassificacaoAbc.
 *  4. Gravar cada Recomendacao em `alerta` (por tipo + referência); as que não voltaram viram RESOLVIDO.
 */
@Service
public class MotorDeAlertas {

    /** RN: alertas recalculados sempre que os dados relevantes mudam. */
    @TransactionalEventListener(fallbackExecution = true)
    public void aoAlterarDados(DadosAlteradosEvent evento) {
        recalcular();
    }

    public void recalcular() {
        // implementar conforme os passos acima
    }
}
