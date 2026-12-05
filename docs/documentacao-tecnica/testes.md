# Testes

> Design de Software (Parte II, item 3): pelo menos **um cenário de sucesso** e **um de rejeição por regra de negócio**, cada um com o critério de aceitação verificado e o resultado obtido.


**Situação da revisão:** os testes automatizados abaixo existem no código-fonte, mas não foram executados nesta revisão. Os resultados de 26/11/2026 são registros da documentação original da equipe. Os demais cenários são roteiros a executar.

## Testes automatizados

| Classe | O que cobre | Como rodar |
| --- | --- | --- |
| `ArvoreAVLTest` | Balanceamento, ordem, intervalo e remoção da árvore | `cd backend && mvn test` |
| `RegrasInteligentesTest` | Reposição, ruptura, despesa fora do padrão e curva ABC | `cd backend && mvn test` |
| `CatalogoProdutosTest` | Catálogo em árvores AVL: ordem, busca por palavra e por código, recarga | `cd backend && mvn test` |

Execute `mvn test` no diretório `backend`; os relatórios do Maven ficam em `target/surefire-reports/` quando gerados. O build Docker usa `-DskipTests`, portanto não comprova aprovação dos testes.

## Cenários do fluxo principal (registrar venda)

### CT01 – Venda com estoque suficiente (sucesso)

| Campo | Valor |
| --- | --- |
| História / critério | US05 / CA05.2 e CA05.4 |
| Pré-condição | Café em grãos 500g com estoque 10 |
| Passos | Login como operador → Nova venda → adicionar 2 × Café em grãos → Pix → Finalizar |
| Resultado esperado | Venda gravada; total = 2 × R$ 38,90 = R$ 77,80; estoque passa a 8 |
| Resultado obtido | Pendente de execução deste cenário exato pela interface. |
| Evidência | Pendente: captura da venda e saldo antes/depois. |

### CT02 – Venda bloqueada por falta de estoque (rejeição por regra de negócio)

| Campo | Valor |
| --- | --- |
| História / critério | US05 / CA05.3 (RN03, RN04) |
| Pré-condição | Café em grãos 500g com estoque 3 |
| Passos | Nova venda → adicionar 5 × Café em grãos → Finalizar |
| Resultado esperado | Mensagem "Estoque insuficiente de Café em grãos 500g: pedido 5, disponível 3."; nenhuma venda ou item gravado; estoque continua 3 |
| Resultado obtido | Pendente de execução deste cenário exato pela interface. |
| Evidência | Pendente: captura da mensagem e consulta ao banco antes/depois. |


### Validação pela API com Docker e MySQL (registro histórico da equipe)

Em 26/11/2026, um operador registrou a venda de duas unidades de produto físico a R$ 38,90 e um serviço a R$ 10,00. Com desconto de R$ 7,80, a API retornou `201` e total de **R$ 80,00**. O estoque do produto caiu de 5 para 3. A consulta de histórico mostrou a saída de duas unidades vinculada à venda.

Com 3 unidades disponíveis, uma nova tentativa de comprar 5 retornou `422` com a quantidade solicitada e o saldo disponível. A consulta filtrada pelo cliente continuou retornando apenas a venda válida e o histórico manteve o mesmo número de movimentações.

O operador recebeu `403` ao tentar cancelar. O administrador cancelou a venda e o estoque voltou a 5. A repetição do cancelamento retornou `422`. Na versão testada naquela data, uma venda de serviço a fiado passou a `A_RECEBER` e apareceu no saldo do cliente. **Atenção:** o código atual (`VendaService.validarCliente`) rejeita novas vendas a fiado com 422; `A_RECEBER` permanece para histórico. O resultado antigo não valida a regra atual. As vendas de teste foram canceladas e os cadastros temporários ficaram inativos. Os cenários manuais CT01 e CT02 ainda aguardam capturas da interface.

Em um teste de concorrência, duas requisições venderam simultaneamente a última unidade de um mesmo produto. Uma retornou `201` e a outra, `422`. O saldo final foi zero e houve uma única saída no histórico. A venda de teste foi cancelada e o produto temporário ficou inativo.


## Cenários complementares e regressão

Todos os cenários desta tabela estão **pendentes de execução na revisão atual**. Os valores são dados fictícios controlados; preparar produtos e usuários antes do teste.

| Caso | História / regra | Procedimento | Resultado esperado |
| --- | --- | --- | --- |
| CT03 | US01 / RN05 | Login válido e depois senha incorreta | Acesso válido; erro 401 com mensagem genérica para credencial incorreta |
| CT04 | US09 / RN05 | Operador tenta consultar `/api/painel` | Acesso negado (403) |
| CT05 | US05 / RN09 | Enviar venda com `FIADO` | 422; nenhuma nova venda |
| CT06 | US05 / RN10 | Desconto maior que subtotal ou limite do operador | 422; saldo inalterado |
| CT07 | US13 / CA13.1 | Administrador cancela venda de duas unidades | Venda cancelada e devolução de duas unidades |
| CT08 | US13 / CA13.2 | Operador cancela; administrador repete cancelamento | 403 e 422, respectivamente |
| CT09 | US05 / RN03 | Duas requisições concorrentes para última unidade | Uma venda aceita; outra rejeitada; saldo zero |
| CT10 | US10 / RN07 | Produto com saldo 3, mínimo 5; consultar alertas após alteração | Recomendação de reposição com dados, regra e resultado |
| CT11 | US10 / RN13 | Consultar alertas como operador | Apenas tipos reposição e ruptura |
| CT12 | US06 / RN08 | Cadastrar cliente com CPF válido de teste; consultar API e banco | CPF cifrado no banco e mascarado na API |
| CT13 | US14 / RN13 | Enviar limite ABC B menor ou igual a A | Rejeição sem alteração dos parâmetros |
| CT14 | US11 / RF11 | Consultar vendas e despesas por intervalo | Resultados correspondem aos dados de teste e filtros |
| CT15 | US05 / RN02 | Vender serviço ativo sem estoque | Venda válida sem saída de estoque |
| CT16 | US04 / RN03 | Registrar saída manual superior ao saldo | Rejeição e saldo preservado |

## Registro de evidências

Para cada execução registrar: data, versão do código, ambiente, responsável, pré-condição, resultado obtido, situação (aprovado/reprovado), captura da interface ou resposta HTTP e, quando necessário, consulta ao banco. Não incluir senhas, cookies ou dados pessoais nas imagens.

Para CT01 e CT02, comparar antes e depois as tabelas `venda`, `item_venda`, `movimentacao_estoque` e o saldo do produto. Usar os IDs dos registros de teste; executar apenas em ambiente de demonstração. Uma mensagem de erro isolada não comprova rollback.

## Conclusão

O registro original da equipe relata validação do fluxo de venda, rejeição por falta de estoque, cancelamento e concorrência pela API. A confirmação dos casos manuais e da regressão na versão atual depende de execução e evidências adicionais. A documentação não atribui aprovação a casos não executados.
