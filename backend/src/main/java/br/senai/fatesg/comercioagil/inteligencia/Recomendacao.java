package br.senai.fatesg.comercioagil.inteligencia;

/**
 * Saída de toda regra inteligente. A justificativa é obrigatória (PI, item 3.2):
 * dados de entrada + regra ou fórmula aplicada + resultado.
 */
public record Recomendacao(TipoAlerta tipo, Integer referenciaId, String titulo,
                           String dadosEntrada, String regra, String resultado) {}
