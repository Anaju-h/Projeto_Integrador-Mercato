-- =====================================================================
-- Mercato · 03 · Views
-- =====================================================================
SET NAMES utf8mb4;  -- os scripts estão em UTF-8 (sem isso, textos com acento ficam corrompidos)

-- Estoque com situação calculada (usada na tela de produtos e no painel)
CREATE VIEW vw_produto_estoque AS
SELECT p.id, p.codigo, p.descricao, c.nome AS categoria, p.tipo,
       p.preco_venda, p.estoque_atual, p.estoque_minimo,
       CASE
         WHEN p.tipo = 'SERVICO'                    THEN 'NAO_SE_APLICA'
         WHEN p.estoque_atual <= p.estoque_minimo/2 THEN 'ACABANDO'
         WHEN p.estoque_atual <= p.estoque_minimo   THEN 'BAIXO'
         ELSE 'NORMAL'
       END AS situacao
  FROM produto p
  JOIN categoria c ON c.id = p.categoria_id
 WHERE p.ativo;

-- Itens abaixo do estoque mínimo (indicador obrigatório do painel)
CREATE VIEW vw_produtos_abaixo_minimo AS
SELECT id, codigo, descricao, categoria, estoque_atual, estoque_minimo,
       estoque_minimo - estoque_atual AS deficit
  FROM vw_produto_estoque
 WHERE tipo = 'FISICO' AND estoque_atual <= estoque_minimo;

-- Faturamento por dia (base para gráfico e média móvel)
CREATE VIEW vw_faturamento_diario AS
SELECT DATE(data_hora) AS dia, COUNT(*) AS qtd_vendas, SUM(total) AS faturamento,
       ROUND(AVG(total), 2) AS ticket_medio
  FROM venda
 WHERE status <> 'CANCELADA'
 GROUP BY DATE(data_hora);

-- Vendas por produto e dia (filtrar por período para "mais vendidos" e curva ABC)
CREATE VIEW vw_vendas_produto_dia AS
SELECT DATE(v.data_hora) AS dia, p.id AS produto_id, p.descricao,
       SUM(iv.quantidade) AS quantidade, SUM(iv.subtotal) AS valor
  FROM item_venda iv
  JOIN venda v   ON v.id = iv.venda_id
  JOIN produto p ON p.id = iv.produto_id
 WHERE v.status <> 'CANCELADA'
 GROUP BY DATE(v.data_hora), p.id, p.descricao;

-- Despesas por categoria e mês
CREATE VIEW vw_despesas_categoria_mes AS
SELECT DATE_FORMAT(d.data_despesa, '%Y-%m') AS mes, cd.nome AS categoria,
       COUNT(*) AS lancamentos, SUM(d.valor) AS total
  FROM despesa d
  JOIN categoria_despesa cd ON cd.id = d.categoria_despesa_id
 GROUP BY mes, cd.nome;

-- LGPD: clientes com dados de contato mascarados (para perfis sem necessidade de ver o dado completo)
CREATE VIEW vw_cliente_mascarado AS
SELECT id, nome,
       CONCAT('(**) *****-', RIGHT(telefone, 4))                         AS telefone,
       CONCAT(LEFT(email, 2), '***@', SUBSTRING_INDEX(email, '@', -1))  AS email,
       ativo
  FROM cliente;
