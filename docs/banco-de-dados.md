# Projeto de Banco de Dados

> Banco de Dados II. Scripts em [`../database/init`](../database/init).

## 1. Requisitos e modelo de negócio
Ver [requisitos.md](requisitos.md), seções 2 a 5.

## 2. SGBD escolhido e justificativa

**MySQL 8.4 LTS.** _[Justificar: gratuito e open source; suporte completo a views, stored procedures, functions, triggers, CHECK constraints, JSON_TABLE e funções de janela; InnoDB com transações ACID e bloqueio por linha; leve em container; equipe já usou na disciplina.]_

## 3. Modelagem

- **DER conceitual:** `uml/der-conceitual.*` _[a fazer]_
- **DER lógico:** `uml/der-logico.*` _[a fazer]_

Entidades: Perfil, Usuário, Categoria, Produto, Fornecedor, Cliente, Venda, ItemVenda, MovimentaçãoEstoque, CategoriaDespesa, Despesa, Alerta, Parâmetro.

## 4. Dicionário de dados

_[Uma tabela por entidade: coluna, tipo, nulo, chave, restrição e descrição. Exemplo:]_

**produto**

| Coluna | Tipo | Nulo | Chave | Restrição | Descrição |
| --- | --- | --- | --- | --- | --- |
| id | INT UNSIGNED | não | PK | auto incremento | Identificador |
| codigo | VARCHAR(20) | não | UK | único | Código interno |
| descricao | VARCHAR(120) | não | | | Nome do produto |
| tipo | ENUM | não | | FISICO, SERVICO | Serviço não controla estoque |
| categoria_id | INT UNSIGNED | não | FK → categoria | | Categoria |
| preco_venda | DECIMAL(10,2) | não | | ≥ 0 | Preço de venda |
| estoque_atual | INT | não | | ≥ 0 | Mantido por trigger |
| estoque_minimo | INT | não | | ≥ 0 | Gatilho do alerta de reposição |
| ativo | BOOLEAN | não | | | Inativação em vez de exclusão |

## 5. Recursos SQL e regras de negócio

| Recurso | Nome | Regra / uso |
| --- | --- | --- |
| View | `vw_produtos_abaixo_minimo` | Indicador do painel |
| View | `vw_faturamento_diario`, `vw_vendas_produto_dia` | Faturamento, mais vendidos, ABC |
| View | `vw_cliente_mascarado` | LGPD |
| Function | `fn_media_vendas_diaria`, `fn_dias_ate_ruptura` | Média móvel e risco de ruptura |
| Function | `fn_faturamento_periodo`, `fn_media_despesa_categoria` | Painel e despesa fora do padrão |
| Procedure | `sp_registrar_venda` | RN02 + RN04 (transação) |
| Procedure | `sp_cancelar_venda`, `sp_movimentar_estoque`, `sp_curva_abc` | Estoque e relatório ABC |
| Trigger | `trg_mov_estoque_bi` / `_ai` | RN03: bloqueia estoque negativo; atualiza saldo |
| Trigger | `trg_item_venda_ai` | RN02: total = soma dos subtotais |
| Trigger | `trg_produto_bd`, `trg_cliente_bd` | RN06: impede exclusão com histórico |
| Trigger | `trg_produto_au_reposicao` | RN07: alerta de reposição |

## 6. Transações e propriedades ACID

_[Demonstrar com `sp_registrar_venda`:]_
- **Atomicidade:** venda com um item sem estoque → `SIGNAL` → `ROLLBACK`: nem venda, nem itens, nem movimentações gravados.
- **Consistência:** CHECKs, FKs e triggers impedem estado inválido (estoque negativo, preço negativo).
- **Isolamento:** `READ COMMITTED` + `SELECT … FOR UPDATE` no produto evitam duas vendas simultâneas do último item.
- **Durabilidade:** InnoDB (redo log) mantém a venda após `COMMIT`, mesmo em queda do servidor.

## 7. Administração: usuários e permissões

| Usuário / papel | Permissões | Motivo |
| --- | --- | --- |
| `ca_app` | SELECT, INSERT, UPDATE, EXECUTE | API: sem DELETE nem DDL (menor privilégio) |
| `ca_relatorio` (role) | SELECT só nas views gerenciais | Relatórios e BI |
| `ca_backup` | SELECT, SHOW VIEW, TRIGGER, LOCK TABLES, EVENT | mysqldump |

## 8. Backup, RTO e RPO

Ver [`database/README.md`](../database/README.md): backup diário criptografado, retenção de 15 dias, **RPO 24 h**, **RTO 1 h**, scripts de backup, restauração e exportação CSV.
