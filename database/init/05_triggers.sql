-- =====================================================================
-- Mercato · 05 · Triggers (integridade e regras de negócio)
-- =====================================================================
SET NAMES utf8mb4;  -- os scripts estão em UTF-8 (sem isso, textos com acento ficam corrompidos)
DELIMITER $$

-- RN: produto físico não pode ficar com estoque negativo; serviço não movimenta estoque
CREATE TRIGGER trg_mov_estoque_bi BEFORE INSERT ON movimentacao_estoque
FOR EACH ROW
BEGIN
  DECLARE v_estoque INT;
  DECLARE v_tipo VARCHAR(10);
  DECLARE v_desc VARCHAR(120);
  DECLARE v_msg VARCHAR(255);
  SELECT estoque_atual, tipo, descricao INTO v_estoque, v_tipo, v_desc
    FROM produto WHERE id = NEW.produto_id FOR UPDATE;
  IF v_tipo = 'SERVICO' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Serviços não têm controle de estoque.';
  END IF;
  IF NEW.tipo = 'SAIDA' AND NEW.quantidade > v_estoque THEN
    SET v_msg = CONCAT('Estoque insuficiente de ', v_desc, ': pedido ', NEW.quantidade, ', disponível ', v_estoque, '.');
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_msg;
  END IF;
END$$

-- Atualiza o saldo do produto a cada movimentação
CREATE TRIGGER trg_mov_estoque_ai AFTER INSERT ON movimentacao_estoque
FOR EACH ROW
BEGIN
  UPDATE produto
     SET estoque_atual = estoque_atual + IF(NEW.tipo = 'ENTRADA', NEW.quantidade, -NEW.quantidade)
   WHERE id = NEW.produto_id;
END$$

-- RN: total da venda = soma dos subtotais − desconto (nunca digitado à mão)
CREATE TRIGGER trg_item_venda_ai AFTER INSERT ON item_venda
FOR EACH ROW
BEGIN
  UPDATE venda v
     SET v.total = GREATEST((SELECT SUM(subtotal) FROM item_venda WHERE venda_id = NEW.venda_id) - v.desconto, 0)
   WHERE v.id = NEW.venda_id;
END$$

-- RN: venda concluída não volta a ser editada (só cancelada pela procedure)
CREATE TRIGGER trg_venda_bu BEFORE UPDATE ON venda
FOR EACH ROW
BEGIN
  IF OLD.status = 'CANCELADA' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Venda cancelada não pode ser alterada.';
  END IF;
END$$

-- RN: registros com histórico não são apagados — usar inativação
CREATE TRIGGER trg_produto_bd BEFORE DELETE ON produto
FOR EACH ROW
BEGIN
  IF EXISTS (SELECT 1 FROM item_venda WHERE produto_id = OLD.id)
     OR EXISTS (SELECT 1 FROM movimentacao_estoque WHERE produto_id = OLD.id) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Produto com histórico não pode ser excluído. Inative-o.';
  END IF;
END$$

CREATE TRIGGER trg_cliente_bd BEFORE DELETE ON cliente
FOR EACH ROW
BEGIN
  IF EXISTS (SELECT 1 FROM venda WHERE cliente_id = OLD.id) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cliente com vendas não pode ser excluído. Inative-o.';
  END IF;
END$$

-- Mantém um alerta de reposição coerente com o estoque (recalculado quando o dado muda)
CREATE TRIGGER trg_produto_au_reposicao AFTER UPDATE ON produto
FOR EACH ROW
BEGIN
  IF NEW.tipo = 'FISICO' AND NEW.estoque_atual <= NEW.estoque_minimo
     AND NOT EXISTS (SELECT 1 FROM alerta WHERE tipo = 'REPOSICAO' AND referencia_id = NEW.id AND status = 'ATIVO') THEN
    INSERT INTO alerta (tipo, referencia_tipo, referencia_id, titulo, dados_entrada, regra, resultado)
    VALUES ('REPOSICAO', 'PRODUTO', NEW.id, CONCAT('Repor ', NEW.descricao),
            CONCAT('estoque atual ', NEW.estoque_atual, ' · mínimo ', NEW.estoque_minimo),
            'estoque_atual <= estoque_minimo',
            'reposição recomendada (a API calcula a quantidade sugerida)');
  ELSEIF NEW.estoque_atual > NEW.estoque_minimo THEN
    UPDATE alerta SET status = 'RESOLVIDO'
     WHERE tipo = 'REPOSICAO' AND referencia_id = NEW.id AND status <> 'RESOLVIDO';
  END IF;
END$$

DELIMITER ;
