#!/bin/bash
# Restaura um backup criptografado. Uso: ./restaurar.sh out/comercio_agil_AAAAMMDD_HHMM.sql.gz.enc
set -euo pipefail
cd "$(dirname "$0")"
source ../../.env
: "${BACKUP_CHAVE:?Defina BACKUP_CHAVE no .env}"
export BACKUP_CHAVE
ARQ="$1"
sha256sum -c "$ARQ.sha256"
openssl enc -d -aes-256-cbc -pbkdf2 -pass env:BACKUP_CHAVE -in "$ARQ" \
  | gunzip \
  | docker exec -i ca-db mysql -uroot -p"$DB_ROOT_PASSWORD" "$DB_NAME"
echo "Banco restaurado a partir de $ARQ"
