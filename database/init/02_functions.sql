-- =====================================================================
-- Mercato · 02 · Functions
-- =====================================================================
SET NAMES utf8mb4;  -- os scripts estão em UTF-8 (sem isso, textos com acento ficam corrompidos)
DELIMITER $$

-- Média diária de unidades vendidas de um produto nos últimos p_dias (média móvel simples)
CREATE FUNCTION fn_media_vendas_diaria(p_produto_id INT UNSIGNED, p_dias INT)
RETURNS DECIMAL(10,2)
READS SQL DATA
BEGIN
  DECLARE v_total INT;
  SELECT COALESCE(SUM(iv.quantidade), 0) INTO v_total
    FROM item_venda iv
    JOIN venda v ON v.id = iv.venda_id
   WHERE iv.produto_id = p_produto_id
     AND v.status <> 'CANCELADA'
     AND v.data_hora >= CURRENT_DATE - INTERVAL p_dias DAY;
  RETURN ROUND(v_total / p_dias, 2);
END$$

-- Dias estimados até o estoque zerar (NULL se não há consumo)
CREATE FUNCTION fn_dias_ate_ruptura(p_produto_id INT UNSIGNED, p_dias INT)
RETURNS DECIMAL(10,1)
READS SQL DATA
BEGIN
  DECLARE v_media DECIMAL(10,2);
  DECLARE v_estoque INT;
  SET v_media = fn_media_vendas_diaria(p_produto_id, p_dias);
  SELECT estoque_atual INTO v_estoque FROM produto WHERE id = p_produto_id;
  IF v_media = 0 THEN RETURN NULL; END IF;
  RETURN ROUND(v_estoque / v_media, 1);
END$$

-- Faturamento (vendas não canceladas) entre duas datas, inclusive
CREATE FUNCTION fn_faturamento_periodo(p_inicio DATE, p_fim DATE)
RETURNS DECIMAL(12,2)
READS SQL DATA
BEGIN
  DECLARE v_total DECIMAL(12,2);
  SELECT COALESCE(SUM(total), 0) INTO v_total
    FROM venda
   WHERE status <> 'CANCELADA'
     AND DATE(data_hora) BETWEEN p_inicio AND p_fim;
  RETURN v_total;
END$$

-- Média mensal de uma categoria de despesa nos p_meses anteriores ao mês de p_ref
CREATE FUNCTION fn_media_despesa_categoria(p_categoria_id INT UNSIGNED, p_ref DATE, p_meses INT)
RETURNS DECIMAL(12,2)
READS SQL DATA
BEGIN
  DECLARE v_total DECIMAL(12,2);
  DECLARE v_inicio DATE;
  SET v_inicio = DATE_FORMAT(p_ref, '%Y-%m-01') - INTERVAL p_meses MONTH;
  SELECT COALESCE(SUM(valor), 0) INTO v_total
    FROM despesa
   WHERE categoria_despesa_id = p_categoria_id
     AND data_despesa >= v_inicio
     AND data_despesa <  DATE_FORMAT(p_ref, '%Y-%m-01');
  RETURN ROUND(v_total / p_meses, 2);
END$$

DELIMITER ;
