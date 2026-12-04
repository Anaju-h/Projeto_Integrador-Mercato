# Diagramas UML — Mercato

Documentação de Design de Software, elaborada a partir do código-fonte entregue do Mercato e dos requisitos revisados. O fluxo principal é o registro de uma venda, conforme o segmento de empório escolhido pelo grupo.

| Diagrama | Imagem | Fonte editável | Rastreabilidade |
| --- | --- | --- | --- |
| Casos de uso | [SVG](casos-de-uso.svg) · [PNG](casos-de-uso.png) | [DOT](casos-de-uso.dot) | RF01–RF14; RN05, RN12, RN13 |
| Atividades | [SVG](atividades-venda.svg) · [PNG](atividades-venda.png) | [DOT](atividades-venda.dot) | US05; RF07; RN02–RN04, RN09–RN11 |
| Sequência | [SVG](sequencia-venda.svg) · [PNG](sequencia-venda.png) | [Python](sequencia-venda.py) / SVG | US05; RF07; RN02–RN04, RN07, RN09–RN11 |
| Classes | [SVG](classes.svg) · [PNG](classes.png) | [DOT](classes.dot) | RF02, RF07, RF10, RF12; RN04, RN07 |
| Implantação | [SVG](implantacao.svg) · [PNG](implantacao.png) | [DOT](implantacao.dot) | RNF03–RNF05; ambiente Docker Compose |

## Prévias dos diagramas

<details>
<summary>Casos de uso</summary>

Observe quais ações são compartilhadas e quais são exclusivas do administrador.

![Diagrama de casos de uso do Mercato](casos-de-uso.png)

[Abrir SVG em tamanho cheio](casos-de-uso.svg)

</details>

<details>
<summary>Atividades</summary>

Acompanhe as decisões desde a seleção dos itens até a confirmação ou rejeição da venda.

![Diagrama de atividades do Mercato](atividades-venda.png)

[Abrir SVG em tamanho cheio](atividades-venda.svg)

</details>

<details>
<summary>Sequência</summary>

Veja em que ordem a interface, a API e o banco participam da venda.

![Diagrama de sequência do Mercato](sequencia-venda.png)

[Abrir SVG em tamanho cheio](sequencia-venda.svg)

</details>

<details>
<summary>Classes</summary>

Observe as dependências entre vendas, catálogo AVL e recálculo de alertas.

![Diagrama de classes do Mercato](classes.png)

[Abrir SVG em tamanho cheio](classes.svg)

</details>

<details>
<summary>Implantação</summary>

Identifique os contêineres de interface, API e banco e como eles se comunicam.

![Diagrama de implantação do Mercato](implantacao.png)

[Abrir SVG em tamanho cheio](implantacao.svg)

</details>

## Casos de uso

O administrador e o operador compartilham operações de caixa e consulta operacional. Cadastros sensíveis, movimentação de estoque, cancelamento, despesas, relatórios e administração de usuários são reservados ao administrador. Os alertas operacionais são de reposição e ruptura; o administrador também acessa os demais tipos. As associações não direcionadas indicam participação, não ordem de execução.

## Atividades e sequência

A venda é validada antes de ser persistida. O serviço bloqueia produtos em ordem de ID, verifica o estoque, calcula valores, registra a venda e seus itens e movimenta o estoque físico. As triggers atualizam o total e o saldo. A transação é concluída antes do recálculo de alertas pelo listener. Exceções durante a transação provocam rollback; erros de validação de negócio são tratados como HTTP 422. Erros de formato/autenticação são tratados antes do serviço. A confirmação HTTP 201 representa apenas o caminho de sucesso. O diagrama de sequência agrupa os repositórios para legibilidade; não há uma classe Java denominada Repositórios. A atividade de persistência também está sujeita a rollback caso ocorra uma falha.

## Classes

Visão selecionada de classes reais, interfaces e records Java, não uma reprodução de todas as classes do sistema. Foram priorizadas vendas, catálogo AVL, usuários, associações JPA e recálculo de alertas. A classe `VendaService` usa `VendaRepository`, que persiste vendas e itens via SQL; não se pressupõe a existência de entidades JPA `Venda` ou `ItemVenda`. Os atributos e métodos mostrados são uma seleção. Losangos preenchidos representam composição; setas tracejadas representam dependência. As multiplicidades de produto/categoria, produto/fornecedor e usuário/perfil derivam das associações JPA.

## Implantação

Ambiente efetivamente descrito em `docker-compose.yml` e `frontend/nginx.conf`: NGINX na porta 80, API na 8080 interna e MySQL na 3306 publicada no host. O volume persiste o banco; os scripts iniciais são montados somente para leitura. HTTPS e restrições adicionais de rede são recomendações de produção, não características confirmadas da demonstração.

## Edição e exportação

Os arquivos DOT podem ser editados em qualquer editor de texto e renderizados com Graphviz:

```bash
dot -Tsvg classes.dot -o classes.svg
dot -Tpng classes.dot -o classes.png
```

Para a sequência, edite o SVG em um editor vetorial ou altere o script Python e execute `python sequencia-venda.py` (dependência: CairoSVG). SVG é preferível para impressão e ampliação. Os diagramas foram gerados por análise estática; não são evidências de execução de testes. O DER conceitual e lógico pertence à entrega de Banco de Dados II e não foi incluído nesta pasta de Design de Software.
