# Testes

> Design de Software (Parte II, item 3): pelo menos **um cenário de sucesso** e **um de rejeição por regra de negócio**, cada um com o critério de aceitação verificado e o resultado obtido.

## Testes automatizados

| Classe | O que cobre | Como rodar |
| --- | --- | --- |
| `ArvoreAVLTest` | Balanceamento, ordem, intervalo e remoção da árvore | `cd backend && mvn test` |
| `RegrasInteligentesTest` | Reposição, ruptura, despesa fora do padrão e curva ABC | `cd backend && mvn test` |
| `CatalogoProdutosTest` | Catálogo em árvores AVL: ordem, busca por palavra e por código, recarga | `cd backend && mvn test` |

## Cenários do fluxo principal (registrar venda)

### CT01 – Venda com estoque suficiente (sucesso)

| Campo | Valor |
| --- | --- |
| História / critério | US05 – "Após confirmar, o estoque de cada produto físico diminui na quantidade vendida." |
| Pré-condição | Café em grãos 500g com estoque 10 |
| Passos | Login como operador → Nova venda → adicionar 2 × Café em grãos → Pix → Finalizar |
| Resultado esperado | Venda gravada; total = 2 × R$ 38,90 = R$ 77,80; estoque passa a 8 |
| Resultado obtido | _[preencher]_ |
| Evidência | _[print]_ |

### CT02 – Venda bloqueada por falta de estoque (rejeição por regra de negócio)

| Campo | Valor |
| --- | --- |
| História / critério | US05 – "Se algum item não tiver estoque suficiente, nada é gravado e aparece a mensagem…" (RN03, RN04) |
| Pré-condição | Café em grãos 500g com estoque 3 |
| Passos | Nova venda → adicionar 5 × Café em grãos → Finalizar |
| Resultado esperado | Mensagem "Estoque insuficiente de Café em grãos 500g: pedido 5, disponível 3."; nenhuma venda ou item gravado; estoque continua 3 |
| Resultado obtido | _[preencher]_ |
| Evidência | _[print + SELECT mostrando que nada foi gravado]_ |

### Validação pela API com Docker e MySQL

Em 26/11/2026, um operador registrou a venda de duas unidades de produto físico a R$ 38,90 e um serviço a R$ 10,00. Com desconto de R$ 7,80, a API retornou `201` e total de **R$ 80,00**. O estoque do produto caiu de 5 para 3. A consulta de histórico mostrou a saída de duas unidades vinculada à venda.

Com 3 unidades disponíveis, uma nova tentativa de comprar 5 retornou `422` com a quantidade solicitada e o saldo disponível. A consulta filtrada pelo cliente continuou retornando apenas a venda válida e o histórico manteve o mesmo número de movimentações.

O operador recebeu `403` ao tentar cancelar. O administrador cancelou a venda e o estoque voltou a 5. A repetição do cancelamento retornou `422`. Uma venda de serviço a fiado passou a `A_RECEBER` e apareceu no saldo do cliente. As vendas de teste foram canceladas e os cadastros temporários ficaram inativos. Os cenários manuais CT01 e CT02 ainda aguardam capturas da interface.

Em um teste de concorrência, duas requisições venderam simultaneamente a última unidade de um mesmo produto. Uma retornou `201` e a outra, `422`. O saldo final foi zero e houve uma única saída no histórico. A venda de teste foi cancelada e o produto temporário ficou inativo.
