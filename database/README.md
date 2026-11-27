# Banco de dados

MySQL 8.4. Os scripts de `init/` rodam automaticamente, em ordem, na **primeira** subida do container (`docker compose up db`).

| Script | Conteúdo |
| --- | --- |
| `01_schema.sql` | Tabelas, PKs, FKs, `CHECK`s e índices |
| `02_functions.sql` | `fn_media_vendas_diaria`, `fn_dias_ate_ruptura`, `fn_faturamento_periodo`, `fn_media_despesa_categoria` |
| `03_views.sql` | `vw_produto_estoque`, `vw_produtos_abaixo_minimo`, `vw_faturamento_diario`, `vw_vendas_produto_dia`, `vw_despesas_categoria_mes`, `vw_cliente_mascarado` |
| `04_procedures.sql` | `sp_registrar_venda` (transação venda + estoque), `sp_movimentar_estoque`, `sp_cancelar_venda`, `sp_curva_abc` |
| `05_triggers.sql` | Estoque nunca negativo, saldo automático, total da venda, bloqueio de exclusão com histórico, alerta de reposição |
| `06_usuarios_permissoes.sh` | Usuário da API (exclusão limitada à tabela `despesa`), papel de relatórios (só views), usuário de backup |
| `07_seed.sql` | Dados fictícios do empório: 34 produtos e serviços em 8 categorias, 16 clientes, 7 fornecedores, ~1.600 vendas em 90 dias, compras semanais de estoque e 4 meses de despesas |

Para recriar do zero: `docker compose down -v && docker compose up db`.

Em um volume existente, abra o MySQL com `docker compose exec db mysql -uroot -p` e aplique a permissão abaixo. Use o banco e o usuário definidos em `DB_NAME` e `DB_APP_USER` caso sejam diferentes dos exemplos.

```sql
GRANT DELETE ON `comercio_agil`.despesa TO 'ca_app'@'%';
```

## Backup e recuperação

| Item | Política |
| --- | --- |
| Frequência | 1 vez ao dia (cron às 02:00) |
| Conteúdo | Dados, routines, triggers e events (`mysqldump --single-transaction`) |
| Proteção | Compactado e **criptografado (AES-256)**, com hash SHA-256 |
| Retenção | 15 dias |
| **RPO** | até 24 h de perda de dados (intervalo entre backups) |
| **RTO** | até 1 h para restaurar (`restaurar.sh` leva minutos com o volume atual) |

```bash
./backup/backup.sh                                    # gera backup
./backup/restaurar.sh backup/out/<arquivo>.sql.gz.enc  # restaura
./backup/exportar_csv.sh                              # exporta views em CSV
```

> A política segue os mínimos do formulário FO-307 (FIEG): backup diário, retenção de 15 dias e cópia criptografada.
