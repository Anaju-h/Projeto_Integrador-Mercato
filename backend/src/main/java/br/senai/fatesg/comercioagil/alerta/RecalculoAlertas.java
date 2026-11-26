package br.senai.fatesg.comercioagil.alerta;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

import br.senai.fatesg.comercioagil.comum.evento.DadosAlteradosEvent;
import br.senai.fatesg.comercioagil.inteligencia.MotorDeAlertas;

@Component
public class RecalculoAlertas {
    private static final Logger log = LoggerFactory.getLogger(RecalculoAlertas.class);
    private final MotorDeAlertas motor;

    public RecalculoAlertas(MotorDeAlertas motor) {
        this.motor = motor;
    }

    @TransactionalEventListener(fallbackExecution = true)
    public void dadosAlterados(DadosAlteradosEvent evento) {
        executar();
    }

    @EventListener(ApplicationReadyEvent.class)
    @Scheduled(cron = "0 5 0 * * *", zone = "America/Sao_Paulo")
    public void executar() {
        try {
            motor.recalcular();
        } catch (RuntimeException e) {
            // A operação que originou o evento já foi confirmada. O próximo evento tenta novamente.
            log.error("Falha ao recalcular os alertas.", e);
        }
    }
}
