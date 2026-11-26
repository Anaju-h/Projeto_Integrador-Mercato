#!/bin/bash
# =====================================================================
# Comércio Ágil · 06 · Usuários do banco e permissões (menor privilégio)
# Executado pelo container do MySQL na primeira inicialização.
# =====================================================================
set -e
mysql -uroot -p"${MYSQL_ROOT_PASSWORD}" "${MYSQL_DATABASE}" <<SQL
-- API: lê, grava, executa procedures e só pode excluir da tabela despesa
CREATE USER IF NOT EXISTS '${MYSQL_APP_USER}'@'%' IDENTIFIED BY '${MYSQL_APP_PASSWORD}';
GRANT SELECT, INSERT, UPDATE, EXECUTE ON \`${MYSQL_DATABASE}\`.* TO '${MYSQL_APP_USER}'@'%';

GRANT DELETE ON \`${MYSQL_DATABASE}\`.despesa TO '${MYSQL_APP_USER}'@'%';

-- Relatórios: somente leitura nas views gerenciais
CREATE ROLE IF NOT EXISTS 'ca_relatorio';
GRANT SELECT ON \`${MYSQL_DATABASE}\`.vw_faturamento_diario      TO 'ca_relatorio';
GRANT SELECT ON \`${MYSQL_DATABASE}\`.vw_vendas_produto_dia      TO 'ca_relatorio';
GRANT SELECT ON \`${MYSQL_DATABASE}\`.vw_despesas_categoria_mes  TO 'ca_relatorio';
GRANT SELECT ON \`${MYSQL_DATABASE}\`.vw_produtos_abaixo_minimo  TO 'ca_relatorio';
GRANT SELECT ON \`${MYSQL_DATABASE}\`.vw_cliente_mascarado       TO 'ca_relatorio';

-- Backup: leitura + o necessário para o mysqldump consistente
CREATE USER IF NOT EXISTS 'ca_backup'@'localhost' IDENTIFIED BY '${MYSQL_APP_PASSWORD}_bkp';
GRANT SELECT, SHOW VIEW, TRIGGER, LOCK TABLES, EVENT, PROCESS ON *.* TO 'ca_backup'@'localhost';
FLUSH PRIVILEGES;
SQL
