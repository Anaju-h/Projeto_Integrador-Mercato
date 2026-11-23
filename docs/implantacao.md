# Implantação

## Diagrama de implantação

Arquivo: [`uml/implantacao.*`](uml)

```
«device» Servidor (Linux + Docker)
 ├── «container» ca-frontend : nginx:1.27   — porta 80 (pública)
 │     └── «artifact» build do React (dist/)
 ├── «container» ca-backend  : eclipse-temurin:21-jre — porta 8080 (rede interna)
 │     └── «artifact» comercio-agil-api.jar
 └── «container» ca-db       : mysql:8.4    — porta 3306 (rede interna)
       └── «artifact» scripts database/init/*.sql · volume db-data
```

## Configurar, executar e demonstrar

1. Instale Docker e Docker Compose.
2. `cp .env.example .env` e troque **todas** as senhas e chaves:
   - `JWT_SECRET`: `openssl rand -base64 48`
   - `CRIPTO_CHAVE`: `openssl rand -base64 32`
3. `docker compose up --build`
4. Acesse `http://localhost` e entre com `ADMIN_EMAIL` / `ADMIN_SENHA`.
5. Roteiro de demonstração: _[preencher com o fluxo da apresentação]_

## Produção (requisitos FIEG – FO-307/FO-358)

- HTTPS/TLS no NGINX, com `COOKIE_SEGURO=true`
- Firewall: só a porta 443 exposta; banco e API somente na rede interna do Docker
- Backup diário criptografado, com 15 dias de retenção (`database/backup/backup.sh` no cron)
- Imagens e dependências sempre na última versão estável (CVEs)
