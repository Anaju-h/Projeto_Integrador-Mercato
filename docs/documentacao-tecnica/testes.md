# Testes

> Design de Software (Parte II, item 3): pelo menos **um cenário de sucesso** e **um de rejeição por regra de negócio**, cada um com o critério de aceitação verificado e o resultado obtido.


## Testes automatizados

| Classe | O que cobre | Como rodar |
| --- | --- | --- |
| `ArvoreAVLTest` | Balanceamento, ordem, intervalo e remoção da árvore | `cd backend && mvn test` |
| `RegrasInteligentesTest` | Reposição, ruptura, despesa fora do padrão e curva ABC | `cd backend && mvn test` |
| `CatalogoProdutosTest` | Catálogo em árvores AVL: ordem, busca por palavra e por código, recarga | `cd backend && mvn test` |

Execute `mvn test` no diretório `backend`; os relatórios do Maven ficam em `target/surefire-reports/` quando gerados. O build Docker usa `-DskipTests`

## Cenários do fluxo principal (registrar venda)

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
| Resultado observado | Botão de incremento desabilitado |
| Estoque final esperado | 8 unidades |


### Validação pela API com Docker e MySQL

Os cenários CT01 e CT02 foram executados pela
interface do Mercato em 06/12/2026.

<!--
PENDÊNCIAS — VALIDAÇÃO PELA API E MYSQL

A validação direta pela API e a conferência dos
registros no MySQL serão realizadas para
complementar as evidências.

- [ ] Validar o registro de venda pela API (CT01).
- [ ] Validar a rejeição por estoque insuficiente pela API (CT02).
- [ ] Conferir a atualização do estoque no MySQL.
- [ ] Conferir os registros de vendas e movimentações.
- [ ] Registrar evidências da execução.
- [ ] Relacionar os resultados aos trechos de código
      responsáveis pelas regras de negócio.
-->

<!--

ANTIGO
Em 26/11/2026, um operador registrou a venda de duas unidades de produto físico a R$ 38,90 e um serviço a R$ 10,00. Com desconto de R$ 7,80, a API retornou `201` e total de **R$ 80,00**. O estoque do produto caiu de 5 para 3. A consulta de histórico mostrou a saída de duas unidades vinculada à venda.

Com 3 unidades disponíveis, uma nova tentativa de comprar 5 retornou `422` com a quantidade solicitada e o saldo disponível. A consulta filtrada pelo cliente continuou retornando apenas a venda válida e o histórico manteve o mesmo número de movimentações.

O operador recebeu `403` ao tentar cancelar. O administrador cancelou a venda e o estoque voltou a 5. A repetição do cancelamento retornou `422`. Na versão testada naquela data, uma venda de serviço a fiado passou a `A_RECEBER` e apareceu no saldo do cliente. **Atenção:** o código atual (`VendaService.validarCliente`) rejeita novas vendas a fiado com 422; `A_RECEBER` permanece para histórico. O resultado antigo não valida a regra atual. As vendas de teste foram canceladas e os cadastros temporários ficaram inativos. Os cenários manuais CT01 e CT02 ainda aguardam capturas da interface.

Em um teste de concorrência, duas requisições venderam simultaneamente a última unidade de um mesmo produto. Uma retornou `201` e a outra, `422`. O saldo final foi zero e houve uma única saída no histórico. A venda de teste foi cancelada e o produto temporário ficou inativo.


-->

<!--
RETIREI A PARTE DOS CENÁRIOS COMPLEMENTARES, JÁ QUE A PRIORIDADE DO ENUNCIADO DO PI FOI PRIORIZAR OS DOIS CENARIOS CT01 E CT02, ## Cenários complementares e regressão
-->

## Registro de evidências
<!--
Para cada execução registrar: data, versão do código, ambiente, responsável, pré-condição, resultado obtido, situação (aprovado/reprovado), captura da interface ou resposta HTTP e, quando necessário, consulta ao banco. Não incluir senhas, cookies ou dados pessoais nas imagens.

Para CT01 e CT02, comparar antes e depois as tabelas `venda`, `item_venda`, `movimentacao_estoque` e o saldo do produto. Usar os IDs dos registros de teste; executar apenas em ambiente de demonstração. Uma mensagem de erro isolada não comprova *rollback* (REVISAR ROLLBACK).
-->

## Conclusão

Os testes realizados permitiram verificar o comportamento do fluxo de vendas do Mercato em dois cenários: venda com estoque suficiente e tentativa de venda com quantidade superior ao estoque disponível.

No cenário CT01, a venda foi concluída com sucesso, apresentando o cálculo correto do valor total e a atualização do estoque.

No cenário CT02, a interface impediu a seleção de uma quantidade superior ao estoque disponível, demonstrando a aplicação da regra de negócio.

Os resultados obtidos pela interface demonstram a importância das validações para a consistência das operações comerciais e do controle de estoque do Mercato.
