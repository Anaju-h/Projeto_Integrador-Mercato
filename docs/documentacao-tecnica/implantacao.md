# Implantação e execução

## Diagrama de implantação

Consulte o [índice UML atual](../uml/README.md). O novo diagrama gráfico está previsto em `uml/implantacao.*`.

```
«device» Servidor (Linux + Docker)
 ├── «container» ca-frontend : nginx:1.27   — porta 80 (pública)
 │     └── «artifact» build do React (dist/)
 ├── «container» ca-backend  : eclipse-temurin:21-jre — porta 8080 (rede interna)
 │     └── «artifact» /app/app.jar
 └── «container» ca-db       : mysql:8.4    — porta 3306 (publicada no host no Compose atual)
       └── «artifact» scripts database/init/*.sql · volume db-data
```


O diagrama acima descreve a configuração local. NGINX encaminha `/api/` ao backend na rede Docker; o backend usa JDBC para `db:3306`. O volume `db-data` preserva o banco entre reinicializações. Os scripts SQL são executados na inicialização de um volume novo.

## Configurar, executar e demonstrar


### 1. Pré-requisitos

Docker com Docker Compose v2; Git se for clonar. No Windows, Docker Desktop em execução. Para execução por containers não é necessário instalar Java, Maven, Node ou MySQL separadamente. É possível utilizar a pasta extraída do ZIP em vez de clonar.

### 2. Obter o projeto

```bash
git clone https://github.com/Anaju-h/Projeto_Integrador-Mercato.git
cd Projeto_Integrador-Mercato
```

### 3. Preparar as variáveis de ambiente

Linux/macOS:

```bash
cp .env.example .env
```

Windows (PowerShell):

```powershell
Copy-Item .env.example .env
```

Edite `.env` e substitua as senhas e chaves de exemplo. Não publique esse arquivo.

| Variável | Finalidade |
| --- | --- |
| `DB_NAME`, `DB_ROOT_PASSWORD` | Nome do banco e credencial administrativa |
| `DB_APP_USER`, `DB_APP_PASSWORD` | Conta da aplicação |
| `JWT_SECRET`, `JWT_EXPIRACAO_MINUTOS` | Assinatura e validade da autenticação |
| `ADMIN_NOME`, `ADMIN_EMAIL`, `ADMIN_SENHA` | Administrador inicial |
| `OPERADOR_NOME`, `OPERADOR_EMAIL`, `OPERADOR_SENHA` | Operador opcional de demonstração |
| `CRIPTO_CHAVE` | Chave AES em Base64, 32 bytes |
| `BACKUP_CHAVE` | Senha do backup criptografado |

Com OpenSSL disponível, gere os valores de JWT e criptografia separadamente:

```bash
openssl rand -base64 48
openssl rand -base64 32
```

Guarde as chaves em local seguro. A perda da chave de criptografia impede a leitura dos CPFs já cifrados.

### 4. Subir e verificar

```bash
docker compose config --quiet
docker compose up --build -d
docker compose ps
docker compose logs --tail=100 backend
```

Acesse `http://localhost` e entre com `ADMIN_EMAIL` e `ADMIN_SENHA`. O banco possui healthcheck; a API aguarda o banco saudável. Se necessário, acompanhe `docker compose logs -f backend`. A rota de saúde é `/api/actuator/health`.

### 5. Roteiro da demonstração

1. Autenticar como administrador, apresentar cadastros e cadastrar produto físico com categoria e preço.
2. Registrar entrada de estoque e conferir saldo.
3. Entrar como operador, pesquisar produto e registrar venda válida via PIX, dinheiro ou cartão.
4. Conferir total, histórico e baixa de estoque; tentar venda superior ao saldo e mostrar rejeição.
5. Retornar como administrador, apresentar painel, relatórios e alerta de reposição quando saldo atingir o mínimo.
6. Exibir dados, regra e resultado da recomendação; mostrar a diferença de acesso entre perfis.
7. Registrar evidências conforme [testes.md](testes.md).

### 6. Encerrar e reiniciar

```bash
docker compose down
docker compose up -d
```

`docker compose down` preserva o volume. **Não execute `docker compose down -v` em ambiente com dados importantes:** esse comando remove o volume e apaga o banco local. Use apenas para reinicialização intencional de ambiente descartável, após backup quando necessário.

### 7. Desenvolvimento e diagnóstico

Para desenvolvimento fora do Compose, utilizar JDK 21, Maven 3.9+, Node 20, Yarn e MySQL 8.4. Consultar o README da raiz para instruções e configurar as variáveis de ambiente do backend (o `.env` do Compose não é automaticamente exportado para o Maven).

- Porta 80 ocupada: ajustar a porta publicada do frontend e acessar a porta escolhida.
- Porta 3306 ocupada: remover ou ajustar a publicação no host, conforme necessidade de acesso externo ao banco.
- Erro de conexão: conferir `docker compose ps`, healthcheck e logs de `db` e `backend`.
- Alteração de credenciais de banco após criação do volume: revisar usuários existentes; scripts de inicialização não rodam novamente em volume já populado.

## Produção (requisitos FIEG – FO-307/FO-358)

- HTTPS/TLS no NGINX, com `COOKIE_SEGURO=true`
- Firewall: só a porta 443 exposta; banco e API somente na rede interna do Docker
- Backup diário criptografado, com 15 dias de retenção (`database/backup/backup.sh` no cron)
- Revisar vulnerabilidades e atualizar imagens e dependências para versões estáveis compatíveis.


**Diferenças do ambiente local:** o Compose original publica 80 e 3306, utiliza HTTP, configura `COOKIE_SEGURO` como `false` e conecta ao MySQL com `useSSL=false`. Para produção, implementar TLS, remover publicação desnecessária do banco, revisar transporte interno, alterar cookie seguro, restringir firewall e proteger segredos. Não se trata de implantação produtiva já validada.

## Backup e recuperação

Os scripts estão em `database/backup/`: `backup.sh`, `restaurar.sh` e `exportar_csv.sh`. O backup utiliza `mysqldump --single-transaction`, inclui rotinas e triggers, compacta e cifra o arquivo, gera checksum e remove arquivos antigos segundo a retenção configurada. O agendamento diário precisa ser configurado externamente, conforme política original. Execute em ambiente Bash com Docker, OpenSSL, gzip e utilitários necessários; verifique a compatibilidade do `.env` com `source` do Bash (valores com espaços precisam de aspas).

Metas documentadas pelo projeto: **RPO de 24 horas** e **RTO de 1 hora**. São metas, não resultados medidos. Testar a restauração em ambiente isolado e manter as chaves de backup e de CPF protegidas e recuperáveis.

## Referências internas

[Design](design.md) · [Testes](testes.md) · [README do projeto](../../README.md). O diagrama UML de implantação deve ser incluído em `uml/implantacao.*`; o texto acima não substitui o artefato gráfico final.
