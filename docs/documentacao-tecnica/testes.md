# Testes

> Design de Software (Parte II, item 3): pelo menos **um cenário de sucesso** e **um de rejeição por regra de negócio**, cada um com o critério de aceitação verificado e o resultado obtido.

## Testes automatizados

| Classe | O que cobre | Como rodar |
| --- | --- | --- |
| `ArvoreAVLTest` | Balanceamento, ordem, intervalo e remoção da árvore | `cd backend && mvn test` |
| `RegrasInteligentesTest` | Reposição, ruptura, despesa fora do padrão e curva ABC | `cd backend && mvn test` |
| `CatalogoProdutosTest` | Catálogo em árvores AVL: ordem, busca por palavra e por código, recarga | `cd backend && mvn test` |

Execute `mvn test` no diretório `backend` para gerar os relatórios do Maven em `target/surefire-reports/` (o build Docker utiliza `-DskipTests`).

## Cenários do fluxo principal (registrar venda)

Os cenários **CT01** e **CT02** foram executados pela interface web do Mercato em **06/12/2026**, utilizando o perfil **Operador**.

### CT01 – Venda com estoque suficiente (sucesso)

#### Dados do teste

| Campo | Informação |
| --- | --- |
| História de usuário | US05 |
| Critérios de aceitação | CA05.2 e CA05.4 |
| Produto | Café especial em grãos 250 g |
| Código | 1101 |
| Perfil | Operador |
| Estoque inicial | 10 unidades |
| Quantidade vendida | 2 unidades |
| Preço unitário | R$ 49,90 |
| Pagamento | PIX |
| Desconto | R$ 0,00 |
| Total | R$ 99,80 |
| Estoque final | 8 unidades |
| Venda registrada | #1595 |
| Data | 06/12/2026 |

#### Evidências (CT01)

1. **Estoque inicial (10 unidades):**
   ![CT01 - Estoque inicial](../identidade-visual/telas/telas-versao-02-mercato/testes/ct01/ct01-01-estoque-inicial.png)
2. **Adição do produto na tela Nova venda:**
   ![CT01 - Adição do produto](../identidade-visual/telas/telas-versao-02-mercato/testes/ct01/ct01-02-adicao.png)
3. **Seleção de 2 unidades e pagamento via PIX (R$ 99,80):**
   ![CT01 - Quantidade e pagamento](../identidade-visual/telas/telas-versao-02-mercato/testes/ct01/ct01-03-quantidade.png)
4. **Registro da venda na listagem:**
   ![CT01 - Venda registrada](../identidade-visual/telas/telas-versao-02-mercato/testes/ct01/ct01-04-venda.png)
5. **Confirmação da venda #1595:**
   ![CT01 - Confirmação](../identidade-visual/telas/telas-versao-02-mercato/testes/ct01/ct01-05-confirmacao.png)
6. **Detalhes da venda #1595:**
   ![CT01 - Detalhes da venda](../identidade-visual/telas/telas-versao-02-mercato/testes/ct01/ct01-06-detalhes.png)
7. **Estoque atualizado para 8 unidades:**
   ![CT01 - Estoque final](../identidade-visual/telas/telas-versao-02-mercato/testes/ct01/ct01-07-estoque-final.png)

### CT02 – Venda bloqueada por falta de estoque (rejeição por regra de negócio)

#### Dados do teste

| Campo | Informação |
| --- | --- |
| História de usuário | US05 |
| Critério de aceitação | CA05.3 |
| Regras de negócio | RN03 e RN04 |
| Produto | Café especial em grãos 250 g |
| Código | 1101 |
| Perfil | Operador |
| Estoque disponível | 8 unidades |
| Quantidade pretendida | 9 unidades |
| Resultado esperado | Impedir a venda acima do estoque |
| Resultado observado | Botão de incremento desabilitado ao atingir 8 unidades |
| Estoque final | 8 unidades |

#### Evidências (CT02)

1. **Limite de 8 unidades atingido na interface (botão de incremento desabilitado):**
   ![CT02 - Limite de estoque na interface](../identidade-visual/telas/telas-versao-02-mercato/testes/ct02/ct02-01-limite.png)
2. **Descarte da tentativa e preservação do saldo em 8 unidades:**
   ![CT02 - Descarte e saldo preservado](../identidade-visual/telas/telas-versao-02-mercato/testes/ct02/ct02-02-descarte.png)

## Implementação das regras verificadas

As regras exercitadas nos cenários **CT01** e **CT02** atuam em três camadas do sistema:

- **Interface (`frontend/src/pages/NovaVenda.jsx`):** o componente `Quantidade` limita o campo `max` ao `estoqueAtual` para produtos físicos e desabilita o botão de incremento (`q >= max`), além de exibir o indicador de estoque máximo atingido (`noLimite`).
- **Backend (`backend/src/main/java/br/senai/fatesg/comercioagil/venda/VendaService.java`):** o método `@Transactional registrar` grava a venda, os itens e a movimentação de saída na mesma transação. Em `carregarItens`, o produto é bloqueado para leitura/atualização e, caso `item.quantidade() > produto.getEstoqueAtual()`, é lançada `RegraNegocioException` (HTTP `422`), provocando o *rollback* automático da transação.
- **Banco de dados (`database/init/01_schema.sql` e `05_triggers.sql`):** a tabela `produto` possui a restrição `ck_produto_estoque` (`estoque_atual >= 0`), e as triggers `trg_mov_estoque_bi` e `trg_mov_estoque_ai` na tabela `movimentacao_estoque` bloqueiam saídas superiores ao saldo disponível e atualizam `produto.estoque_atual`.

## Conclusão

Os testes realizados pela interface confirmaram o comportamento esperado do fluxo principal de vendas do Mercato nos dois cenários exigidos:

- No **CT01**, a venda `#1595` foi concluída com sucesso (`2 × R$ 49,90 = R$ 99,80` via PIX), registrando o pedido e atualizando o estoque de **10** para **8** unidades.
- No **CT02**, a interface bloqueou a seleção de **9** unidades quando havia **8** disponíveis, preservando o saldo após o descarte da operação.

*(Observação: para complementar as evidências com validação direta via API e consulta às tabelas `venda`, `item_venda` e `movimentacao_estoque` no MySQL, basta executar os endpoints com o ambiente Docker ativo.)*
