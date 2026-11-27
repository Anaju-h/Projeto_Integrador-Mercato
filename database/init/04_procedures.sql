-- =====================================================================
-- Mercato · 04 · Stored procedures
-- =====================================================================
SET NAMES utf8mb4;  -- os scripts estão em UTF-8 (sem isso, textos com acento ficam corrompidos)
DELIMITER $$

-- Registra uma venda completa em UMA transação (atomicidade):
-- cabeçalho + itens + saída de estoque. Qualquer falha desfaz tudo.
-- p_itens: JSON [{"produtoId":1,"quantidade":2}, ...] — o preço vem do cadastro.
CREATE PROCEDURE sp_registrar_venda(
  IN  p_usuario_id INT UNSIGNED,
  IN  p_cliente_id INT UNSIGNED,
  IN  p_forma_pagamento VARCHAR(20),
  IN  p_desconto DECIMAL(10,2),
  IN  p_itens JSON,
  OUT p_venda_id INT UNSIGNED)
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;                                   -- devolve a mensagem original para a API
  END;

  IF p_itens IS NULL OR JSON_LENGTH(p_itens) = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'A venda precisa ter pelo menos um item.';
  END IF;

  SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
  START TRANSACTION;

    INSERT INTO venda (cliente_id, usuario_id, forma_pagamento, status, desconto)
    VALUES (p_cliente_id, p_usuario_id, p_forma_pagamento,
            IF(p_forma_pagamento = 'FIADO', 'A_RECEBER', 'CONCLUIDA'), COALESCE(p_desconto, 0));
    SET p_venda_id = LAST_INSERT_ID();

    -- grava os itens com o preço do cadastro (a trigger de estoque bloqueia as linhas do produto)
    INSERT INTO item_venda (venda_id, produto_id, quantidade, preco_unitario)
    SELECT p_venda_id, p.id, j.quantidade, p.preco_venda
      FROM JSON_TABLE(p_itens, '$[*]' COLUMNS (
             produto_id INT PATH '$.produtoId',
             quantidade INT PATH '$.quantidade')) j
      JOIN produto p ON p.id = j.produto_id AND p.ativo;

    IF ROW_COUNT() <> JSON_LENGTH(p_itens) THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Há produto inexistente ou inativo na venda.';
    END IF;

    -- saída de estoque só para produtos físicos; a trigger bloqueia estoque negativo
    INSERT INTO movimentacao_estoque (produto_id, tipo, quantidade, motivo, venda_id, usuario_id)
    SELECT iv.produto_id, 'SAIDA', iv.quantidade, CONCAT('Venda #', p_venda_id), p_venda_id, p_usuario_id
      FROM item_venda iv
      JOIN produto p ON p.id = iv.produto_id
     WHERE iv.venda_id = p_venda_id AND p.tipo = 'FISICO';

  COMMIT;
END$$

-- Entrada ou saída manual de estoque (compra, perda, ajuste)
CREATE PROCEDURE sp_movimentar_estoque(
  IN p_produto_id INT UNSIGNED, IN p_tipo VARCHAR(10), IN p_quantidade INT,
  IN p_motivo VARCHAR(120), IN p_usuario_id INT UNSIGNED)
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END;
  START TRANSACTION;
    INSERT INTO movimentacao_estoque (produto_id, tipo, quantidade, motivo, usuario_id)
    VALUES (p_produto_id, p_tipo, p_quantidade, p_motivo, p_usuario_id);
  COMMIT;
END$$

-- Cancela uma venda e devolve os itens ao estoque (mesma transação)
CREATE PROCEDURE sp_cancelar_venda(IN p_venda_id INT UNSIGNED, IN p_usuario_id INT UNSIGNED)
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END;
  START TRANSACTION;
    IF (SELECT status FROM venda WHERE id = p_venda_id FOR UPDATE) = 'CANCELADA' THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Esta venda já está cancelada.';
    END IF;
    UPDATE venda SET status = 'CANCELADA' WHERE id = p_venda_id;
    INSERT INTO movimentacao_estoque (produto_id, tipo, quantidade, motivo, venda_id, usuario_id)
    SELECT iv.produto_id, 'ENTRADA', iv.quantidade, CONCAT('Cancelamento da venda #', p_venda_id), p_venda_id, p_usuario_id
      FROM item_venda iv JOIN produto p ON p.id = iv.produto_id
     WHERE iv.venda_id = p_venda_id AND p.tipo = 'FISICO';
  COMMIT;
END$$

-- Curva ABC por valor vendido no período (relatório gerencial)
CREATE PROCEDURE sp_curva_abc(IN p_inicio DATE, IN p_fim DATE)
BEGIN
  WITH vendido AS (
    SELECT produto_id, descricao, SUM(quantidade) AS quantidade, SUM(valor) AS valor
      FROM vw_vendas_produto_dia
     WHERE dia BETWEEN p_inicio AND p_fim
     GROUP BY produto_id, descricao
  ), acumulado AS (
    SELECT *, valor / SUM(valor) OVER () * 100 AS percentual,
           SUM(valor) OVER (ORDER BY valor DESC ROWS UNBOUNDED PRECEDING) / SUM(valor) OVER () * 100 AS percentual_acumulado
      FROM vendido
  )
  SELECT produto_id, descricao, quantidade, valor,
         ROUND(percentual, 2) AS percentual, ROUND(percentual_acumulado, 2) AS percentual_acumulado,
         CASE WHEN percentual_acumulado - percentual < 80 THEN 'A'
              WHEN percentual_acumulado - percentual < 95 THEN 'B'
              ELSE 'C' END AS classe
    FROM acumulado
   ORDER BY valor DESC;
END$$

DELIMITER ;
