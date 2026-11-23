#!/bin/bash
# Exporta as views gerenciais em CSV (procedimento de exportação). Uso: ./exportar_csv.sh
set -euo pipefail
cd "$(dirname "$0")"
source ../../.env
mkdir -p out/csv
for VIEW in vw_faturamento_diario vw_vendas_produto_dia vw_despesas_categoria_mes vw_produtos_abaixo_minimo; do
  docker exec ca-db mysql -uroot -p"$DB_ROOT_PASSWORD" "$DB_NAME" -B -e "SELECT * FROM $VIEW" \
    | tr '\t' ';' > "out/csv/$VIEW.csv"
  echo "Exportado: out/csv/$VIEW.csv"
done
