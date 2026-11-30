#!/bin/bash
# Backup diário, criptografado (AES-256) e com retenção de 15 dias.
# Uso: ./backup.sh   (agende no cron: 0 2 * * * /caminho/backup.sh)
set -euo pipefail
cd "$(dirname "$0")"
source ../../.env
: "${BACKUP_CHAVE:?Defina BACKUP_CHAVE no .env}"
export BACKUP_CHAVE
DESTINO="out"; RETENCAO_DIAS=15
mkdir -p "$DESTINO"
ARQ="$DESTINO/comercio_agil_$(date +%Y%m%d_%H%M).sql.gz.enc"

docker exec ca-db mysqldump -uroot -p"$DB_ROOT_PASSWORD" \
  --single-transaction --routines --triggers --events --set-gtid-purged=OFF "$DB_NAME" \
  | gzip -9 \
  | openssl enc -aes-256-cbc -pbkdf2 -salt -pass env:BACKUP_CHAVE -out "$ARQ"

sha256sum "$ARQ" > "$ARQ.sha256"
find "$DESTINO" -name 'comercio_agil_*' -mtime +"$RETENCAO_DIAS" -delete
echo "Backup gerado: $ARQ"
