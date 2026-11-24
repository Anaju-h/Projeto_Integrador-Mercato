package br.senai.fatesg.comercioagil.comum.excecao;

import java.sql.SQLException;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** Converte exceções em respostas claras, sem vazar detalhes internos (OWASP / FO-358). */
@RestControllerAdvice
public class TratadorGlobalDeErros {

    private static final Logger log = LoggerFactory.getLogger(TratadorGlobalDeErros.class);
    /** SQLSTATE usado pelas triggers/procedures para regras de negócio (SIGNAL SQLSTATE '45000'). */
    private static final String SQLSTATE_REGRA = "45000";

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ErroResposta> validacao(MethodArgumentNotValidException e) {
        Map<String, String> campos = new LinkedHashMap<>();
        e.getBindingResult().getFieldErrors().forEach(f -> campos.putIfAbsent(f.getField(), f.getDefaultMessage()));
        return ResponseEntity.badRequest()
            .body(new ErroResposta(400, "Confira os campos destacados.", campos, LocalDateTime.now()));
    }

    @ExceptionHandler(RegraNegocioException.class)
    ResponseEntity<ErroResposta> regra(RegraNegocioException e) {
        return ResponseEntity.unprocessableEntity()
            .body(new ErroResposta(422, e.getMessage(), e.campos(), LocalDateTime.now()));
    }

    @ExceptionHandler(RecursoNaoEncontradoException.class)
    ResponseEntity<ErroResposta> naoEncontrado(RecursoNaoEncontradoException e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ErroResposta.de(404, e.getMessage()));
    }

    @ExceptionHandler(AccessDeniedException.class)
    ResponseEntity<ErroResposta> acessoNegado() {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
            .body(ErroResposta.de(403, "Seu perfil não tem permissão para esta ação."));
    }

    /** Mensagens de regra vindas do banco (triggers/procedures) chegam ao usuário; o resto vira erro genérico. */
    @ExceptionHandler(DataAccessException.class)
    ResponseEntity<ErroResposta> banco(DataAccessException e) {
        Throwable causa = e.getMostSpecificCause();
        if (causa instanceof SQLException sql && SQLSTATE_REGRA.equals(sql.getSQLState())) {
            return ResponseEntity.unprocessableEntity().body(ErroResposta.de(422, sql.getMessage()));
        }
        log.error("Erro de acesso a dados", e);
        return generico();
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<ErroResposta> inesperado(Exception e) {
        log.error("Erro inesperado", e);
        return generico();
    }

    private ResponseEntity<ErroResposta> generico() {
        return ResponseEntity.internalServerError()
            .body(ErroResposta.de(500, "Algo deu errado do nosso lado. Tente novamente em instantes."));
    }
}
