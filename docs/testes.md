# Testes

> Design de Software (Parte II, item 3): pelo menos **um cenário de sucesso** e **um de rejeição por regra de negócio**, cada um com o critério de aceitação verificado e o resultado obtido.

## Testes automatizados

| Classe | O que cobre | Como rodar |
| --- | --- | --- |
| `ArvoreAVLTest` | Balanceamento, ordem, intervalo e remoção da árvore | `cd backend && mvn test` |
| `RegrasInteligentesTest` | Reposição, ruptura, despesa fora do padrão e curva ABC | `cd backend && mvn test` |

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
