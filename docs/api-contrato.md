# Contrato da API (o que o front-end consome)

Este documento descreve **exatamente** as rotas, parâmetros e respostas que as telas
já prontas do front-end esperam. O back-end pode implementar na ordem que quiser:
enquanto uma rota não existe, a tela correspondente mostra "Não foi possível carregar"
com o botão **Tentar de novo**, sem quebrar o resto do sistema.

- Base: `/api` (context path do Spring). Em desenvolvimento o Vite repassa `http://localhost:5173/api/*` → `http://localhost:8080/api/*`.
- JSON em `camelCase`. Datas em ISO-8601 (`2026-11-23`, `2026-11-23T14:05:00`). Valores monetários como número (`89.9`), nunca string.
- Respostas de sucesso sem corpo: `204 No Content`.

## Ajustes necessários no back-end para começar

1. **Autenticação desligada no front por enquanto.** O front entra direto com um usuário
   provisório (ADMINISTRADOR) e **não chama** `/auth/login` nem `/auth/me`
   (`AUTENTICACAO_ATIVA = false` em `frontend/src/contexts/AuthContext.jsx`).
   No `SecurityConfig`, liberar temporariamente todas as rotas (`anyRequest().permitAll()`)
   e desabilitar CSRF até o login ser ligado. Quando o login estiver pronto, basta trocar
   a constante para `true` no front: tela de login, `/auth/me` e logout já estão implementados.
2. Enquanto não houver usuário logado, movimentações de estoque, vendas e despesas precisam de um
   `usuario_id`: usar o usuário administrador do seed (id 1) como padrão provisório.
   O front se identifica como "Ana Júlia Nunes Souza" (`ana@comercioagil.com.br`, ADMINISTRADOR):
   vale criar esse usuário no seed para a tela de Usuários reconhecer "você".
3. O `ProdutoDTO.Response` precisa trazer `precoCusto`, `fornecedorId`, `fornecedor` e
   `categoria` (nome), além do que já tem (ver formato abaixo).

## Erros

Toda resposta de erro (4xx/5xx) deve ter o formato do `ErroResposta`:

```json
{ "status": 422, "mensagem": "Já existe um produto com o código 1042.", "campos": { "codigo": "Código já cadastrado" }, "momento": "2026-11-23T14:05:00" }
```

- `mensagem` é mostrada ao usuário como está → escrever em português, frase completa.
- `campos` (opcional) aparece embaixo de cada campo do formulário. As chaves são os nomes
  dos campos do corpo enviado (`codigo`, `descricao`, `categoriaId`, `precoVenda`…).
- Validação do Bean Validation → `400` com `campos`. Regra de negócio / trigger do banco (SQLSTATE 45000) → `422`.
- Se a API estiver desligada, o front mostra: "Não foi possível conectar ao servidor".

---

## Painel (tela inicial)

### `GET /painel?inicio=AAAA-MM-DD&fim=AAAA-MM-DD`

```json
{
  "faturamento": 18450.9,
  "faturamentoVariacao": 12,          // % vs. período anterior de mesmo tamanho (null se não houver base)
  "vendas": 214,
  "vendasVariacao": -3,               // idem
  "ticketMedio": 86.22,
  "despesas": 6230.0,
  "lancamentosDespesa": 9,
  "abaixoDoMinimo": [ { "produtoId": 7, "descricao": "Azeite extravirgem 500 ml", "estoqueAtual": 2, "estoqueMinimo": 6 } ],
  "serieDiaria": [ { "data": "2026-11-23", "faturamento": 812.4, "vendas": 11 } ],   // sempre os ÚLTIMOS 30 dias até "fim", um item por dia (dias sem venda com 0)
  "maisVendidos": [ { "produtoId": 3, "descricao": "Queijo Canastra (kg)", "quantidade": 48, "valor": 3360.0, "percentual": 18.2, "classe": "A" } ]   // top 5 do período, classe = curva ABC
}
```

### Alertas

Ficam na tabela `alerta`, gerados pelo `MotorDeAlertas` (RN07). O front mostra os alertas em três
lugares que dividem os mesmos dados: o **sino** do topo (atualiza a cada 2 minutos), o card
**Alertas** do Painel e a tela **Alertas**.

O motor recalcula na inicialização, diariamente e após a confirmação de mudanças em produtos, estoque, vendas, despesas ou parâmetros. Reposição e ruptura consideram os produtos físicos ativos. Despesas usam o mês corrente e a média configurada. A curva ABC gera um resumo de prioridades do mês corrente.

#### `GET /alertas` e `GET /alertas?status=RESOLVIDO`

Sem parâmetro: os **pendentes** (status `ATIVO` ou `VISTO`). Com `status=RESOLVIDO`: o histórico
dos resolvidos (pode limitar aos últimos 90 dias). O OPERADOR só recebe os alertas de estoque
(`REPOSICAO` e `RISCO_RUPTURA`).

```json
[
  {
    "id": 12, "tipo": "RISCO_RUPTURA", "status": "ATIVO",
    "titulo": "Azeite extravirgem 500 ml pode acabar em 2 dias",
    "dadosEntrada": "Estoque atual: 3 un.\nMédia de vendas (7 dias): 1,4 un./dia",
    "regra": "Dias até acabar = estoque ÷ média diária. Alerta se for menor que 3 dias (RUPTURA_DIAS_LIMITE).",
    "resultado": "Estoque dura cerca de 2 dias. Comprar 10 un. cobre os próximos 7 dias.",
    "referenciaTipo": "PRODUTO", "referenciaId": 7, "referenciaNome": "Azeite extravirgem 500 ml",
    "criadoEm": "2026-11-24T07:30:00"
  }
]
```

- `status`: `ATIVO` (novo, ainda não aberto), `VISTO` (já aberto) ou `RESOLVIDO`.
- `tipo`: `RISCO_RUPTURA` · `REPOSICAO` · `DESPESA_FORA_PADRAO` · `CURVA_ABC`.
- `dadosEntrada`, `regra` e `resultado` são a **justificativa** do alerta (RF10). A tela mostra os três
  em sequência ("O que o sistema leu → Regra aplicada → Conclusão"); `\n` vira quebra de linha.
  Escrever em português, com os números reais usados no cálculo.
- `referenciaTipo`: `PRODUTO`, `DESPESA` ou `PERIODO`. `referenciaNome` é opcional: quando vem num
  alerta de produto, o botão "Ver produto" abre a tela de produtos já buscando por esse nome.
- O front ordena: novos primeiro, depois ruptura → reposição/despesa → curva ABC, depois os mais recentes.

#### `PATCH /alertas/status` → `204`

```json
{ "ids": [12, 15], "status": "VISTO" }
```

Muda vários de uma vez. Usado ao abrir um alerta (`VISTO`), em "Marcar todos como vistos" (`VISTO`),
em "Marcar como resolvido" (`RESOLVIDO`) e em "Reabrir" (`VISTO`).
Se o motor recalcular e a condição continuar valendo depois de resolvido, ele pode criar um alerta novo.

---

## Vendas

### `GET /vendas?pagina=1&status=&busca=&data=`

| Parâmetro | Descrição |
|---|---|
| `pagina` | começa em 1; 20 vendas por página |
| `status` | vazio (todas), `CONCLUIDA`, `A_RECEBER` ou `CANCELADA` |
| `busca` | número da venda ou nome do cliente (a tela de Clientes abre `/vendas?status=A_RECEBER&busca=Nome`) |
| `data` | `AAAA-MM-DD`: só vendas desse dia (vem do clique no gráfico do painel) |

```json
{
  "itens": [ { "id": 1532, "dataHora": "2026-11-23T10:42:00", "cliente": "João Pereira", "quantidadeItens": 3, "formaPagamento": "PIX", "total": 154.7, "status": "CONCLUIDA" } ],
  "pagina": 1, "paginas": 8, "total": 152, "totalFiltrado": 13120.5,
  "resumo": {
    "hoje": { "valor": 812.4, "quantidade": 11 },
    "semana": { "valor": 5120.0, "quantidade": 63 },
    "aReceber": { "valor": 380.0, "quantidade": 4 },
    "canceladas": { "quantidade": 2 }
  }
}
```

- `cliente` é `null` para venda avulsa.
- `formaPagamento`: `DINHEIRO` · `PIX` · `CARTAO_DEBITO` · `CARTAO_CREDITO`. `FIADO` só aparece em vendas antigas.
- `total` e `totalFiltrado` respeitam os filtros; `resumo` ignora os filtros.
- Para o OPERADOR, `totalFiltrado` e `resumo` vêm `null`: ele recebe só a lista para consulta.

### `GET /vendas/{id}`

```json
{
  "id": 1532, "dataHora": "2026-11-23T10:42:00", "cliente": "João Pereira", "usuario": "Ana Júlia",
  "formaPagamento": "PIX", "status": "CONCLUIDA", "desconto": 5.0, "total": 154.7,
  "itens": [ { "produtoId": 3, "descricao": "Queijo Canastra (kg)", "quantidade": 1, "precoUnitario": 70.0, "subtotal": 70.0 } ]
}
```

### `POST /vendas` → `201`

Administrador e Operador autenticados podem registrar uma venda. A resposta tem o mesmo formato do detalhe.

```json
{ "clienteId": 6, "formaPagamento": "PIX", "desconto": 5, "itens": [{ "produtoId": 3, "quantidade": 2 }] }
```

- O preço unitário vem do cadastro e fica gravado no item. A venda, os itens e a baixa dos produtos físicos são gravados em uma transação.
- Venda avulsa aceita `clienteId: null`. `FIADO` (venda a prazo) é recusado com `422` no campo `formaPagamento`.
- Desconto acima do subtotal, item duplicado, cliente inativo e saldo insuficiente retornam `422`.
- **RN: limite de desconto do operador.** O OPERADOR só pode dar desconto até `DESCONTO_LIMITE_OPERADOR`% do subtotal (padrão 10). Acima disso → `422` em `campos.desconto`. O ADMINISTRADOR não tem limite.

### `GET /vendas/regras`

Regras que a tela do caixa precisa conhecer antes de finalizar.

```json
{ "descontoMaximoPercentual": 10 }
```

`descontoMaximoPercentual` é `null` para o ADMINISTRADOR (sem limite).

### `GET /vendas/exportar?status=&busca=&data=`

Só ADMINISTRADOR. Mesmos filtros da listagem, **sem paginação**: devolve todas as vendas do filtro, da mais nova para a mais antiga, para o CSV.

```json
[ { "id": 1532, "dataHora": "2026-11-23T10:42:00", "cliente": "João Pereira", "operador": "João Costa", "formaPagamento": "PIX",
    "quantidadeItens": 3, "desconto": 5.0, "total": 154.7, "status": "CONCLUIDA" } ]
```

### `POST /vendas/{id}/cancelar` → `204`

Só ADMINISTRADOR. Devolve ao estoque as quantidades baixadas na venda original. Venda já cancelada → `422`. Se um item com baixa foi convertido em serviço, o cancelamento informa que é preciso voltar o cadastro para produto físico.

---

## Produtos e estoque

### `GET /produtos`

Lista **todos os produtos ativos** (sem paginação: a microempresa tem poucas centenas de itens;
o front filtra e busca localmente).

```json
[
  {
    "id": 3, "codigo": "1042", "descricao": "Queijo Canastra meia-cura (kg)", "tipo": "FISICO",
    "categoriaId": 2, "categoria": "Frios e queijos",
    "fornecedorId": 5, "fornecedor": "Laticínios Serra da Canastra",
    "precoVenda": 89.9, "precoCusto": 58.0,
    "estoqueAtual": 12, "estoqueMinimo": 5, "ativo": true
  }
]
```

- `tipo`: `FISICO` (tem estoque) ou `SERVICO` (estoque ignorado).
- `fornecedorId` / `fornecedor` podem ser `null`.
- Para o OPERADOR, `precoCusto`, `fornecedorId` e `fornecedor` vêm sempre `null` (informação gerencial). Vale também para `GET /produtos/busca`.
- A situação (normal / abaixo do mínimo / esgotado) é calculada no front a partir de `estoqueAtual` e `estoqueMinimo`.

### `GET /produtos/busca?prefixo=queijo`

Retorna o mesmo formato de `GET /produtos`, em ordem de descrição, para os itens ativos cujo nome começa com o prefixo. A árvore AVL ignora diferenças de acentos e maiúsculas. Uma busca vazia retorna uma lista vazia.

### `GET /produtos/busca?prefixo=`

Busca pelos índices em árvore AVL do catálogo: começo de **qualquer palavra** do nome (sem diferenciar acentos) ou código.
Várias palavras ("queijo serro") devolvem os produtos que têm todas. Mesmo formato de `GET /produtos`.

### `GET /produtos/indice`

Números das árvores AVL do catálogo (para a tela e o relatório técnico):

```json
{ "produtos": 34, "alturaPorNome": 6, "alturaMinimaPorNome": 6, "palavrasIndexadas": 162, "alturaPorPalavra": 9,
  "rotacoes": 199, "comparacoesUltimaBusca": 15, "tempoCargaMs": 4, "carregadoEm": "2026-11-27T12:10:00" }
```

### `POST /produtos` → `201` com o produto  ·  `PUT /produtos/{id}` → `200` com o produto

Corpo:

```json
{ "codigo": "1042", "descricao": "Queijo Canastra meia-cura (kg)", "tipo": "FISICO", "categoriaId": 2, "fornecedorId": 5, "precoVenda": 89.9, "precoCusto": 58.0, "estoqueMinimo": 5 }
```

- `estoqueAtual` **não** vem no corpo: começa em 0 e só muda por movimentação (triggers do banco).
- `fornecedorId` pode ser `null`. Para `SERVICO`, o front manda `estoqueMinimo: 0`.
- Código repetido → `422` com `campos.codigo`.

### `PATCH /produtos/{id}/inativar` → `204`

Só ADMINISTRADOR. O produto some do `GET /produtos`; vendas antigas continuam no histórico.

### `GET /produtos/{id}/movimentacoes`

Mais recentes primeiro. Aceita `de` e `ate` no formato `AAAA-MM-DD`, ambos opcionais.
O filtro inclui os dias inicial e final. Um intervalo invertido retorna `422`.
Sem filtro, a tela mostra as 6 últimas movimentações. Com filtro, mostra todas as movimentações do período.

```json
[ { "id": 88, "tipo": "ENTRADA", "quantidade": 10, "motivo": "Compra de fornecedor", "vendaId": null, "usuario": "Ana Júlia", "criadoEm": "2026-11-22T16:20:00" } ]
```

### `POST /estoque/movimentacoes` → `201`

```json
{ "produtoId": 3, "tipo": "ENTRADA", "quantidade": 10, "motivo": "Compra de fornecedor" }
```

- `tipo`: `ENTRADA` ou `SAIDA`; `quantidade` inteiro > 0; `motivo` até 120 caracteres.
- Saída maior que o estoque → `422` (a trigger do banco já bloqueia; repassar a mensagem).
- Produto `SERVICO` → `422`.

---

## Categorias de produto

| Rota | Corpo | Resposta |
|---|---|---|
| `GET /categorias` | – | `[ { "id": 2, "nome": "Frios e queijos", "ativo": true } ]` (só ativas, ordem alfabética) |
| `POST /categorias` | `{ "nome": "Vinhos" }` | `201` com a categoria |
| `PUT /categorias/{id}` | `{ "nome": "Vinhos e espumantes" }` | `200` com a categoria |
| `PATCH /categorias/{id}/inativar` | – | `204` |

Nome repetido → `422`.

## Clientes

Todas as rotas valem para os dois perfis, exceto inativar (só ADMINISTRADOR).

### `GET /clientes`

Todos os clientes **ativos**, em ordem alfabética (o front busca e filtra localmente).

```json
[
  {
    "id": 6, "nome": "Maria Aparecida Souza", "cpf": "***.456.789-**",
    "telefone": "62999990000", "email": "maria@exemplo.com", "consentimento": true,
    "totalComprado": 1840.5, "ultimaCompra": "2026-11-21T17:05:00", "valorAReceber": 120.0
  }
]
```

- **LGPD:** `cpf` sai **sempre mascarado** (o banco guarda cifrado). `telefone` e `email`
  saem completos para ADMINISTRADOR e mascarados para OPERADOR (ex.: `"(**) *****-0000"`,
  use a `vw_cliente_mascarado`). O front mostra o que vier.
- `totalComprado`: soma das vendas não canceladas. `ultimaCompra`: `null` se nunca comprou.
- Para o OPERADOR, `totalComprado` e `valorAReceber` vêm `null` (informação gerencial).
- `valorAReceber`: soma das vendas `A_RECEBER` (fiado) do cliente; `0` se não houver.

### `POST /clientes` → `201`  ·  `PUT /clientes/{id}` → `200`

```json
{ "nome": "Maria Aparecida Souza", "cpf": "12345678909", "telefone": "62999990000", "email": "maria@exemplo.com", "consentimento": true }
```

- Só `nome` é obrigatório (mínimo 3 letras). `cpf`, `telefone` e `email` podem ser `null`.
- `cpf` e `telefone` chegam **só com dígitos**. Validar o CPF (dígitos verificadores) e cifrar antes de gravar.
- No **PUT**, se a chave `cpf` **não vier** no corpo, manter o CPF atual (o front só manda quando o usuário redigita).
  Se vier `null`, apagar o CPF.
- O mesmo vale para `telefone` e `email`. Ao editar, o front envia apenas os contatos alterados, para preservar os valores mascarados.
- CPF inválido → `400`/`422` com `campos.cpf`.

### `PATCH /clientes/{id}/inativar` → `204`

Só ADMINISTRADOR. O cliente some do `GET /clientes`; as vendas continuam no histórico
(o banco não deixa excluir cliente com vendas: `trg_cliente_bd`).

---

## Fornecedores

Só ADMINISTRADOR (o `GET` também é usado nos formulários de produto e despesa).

### `GET /fornecedores`

Só ativos, em ordem alfabética.

```json
[
  {
    "id": 5, "razaoSocial": "Laticínios Serra da Canastra", "cnpj": "12345678000190",
    "contato": "Paulo (vendas)", "telefone": "3433330000", "email": "vendas@exemplo.com",
    "quantidadeProdutos": 4, "comprasNoMes": 2380.0
  }
]
```

- `quantidadeProdutos`: produtos ativos com este fornecedor como principal.
- `comprasNoMes`: soma das despesas do mês atual lançadas com este fornecedor.

### `POST /fornecedores` → `201`  ·  `PUT /fornecedores/{id}` → `200`

```json
{ "razaoSocial": "Laticínios Serra da Canastra", "cnpj": "12345678000190", "contato": "Paulo (vendas)", "telefone": "3433330000", "email": "vendas@exemplo.com" }
```

- Obrigatórios: `razaoSocial` e `cnpj` (14 dígitos, sem pontuação; validar os dígitos verificadores).
- CNPJ repetido → `422` com `campos.cnpj`.

### `PATCH /fornecedores/{id}/inativar` → `204`

Os produtos que tinham este fornecedor como principal ficam com `fornecedor_id = NULL`.
As despesas antigas continuam apontando para ele.

---

## Despesas

Só ADMINISTRADOR.

### `GET /despesas?mes=AAAA-MM`

```json
{
  "itens": [
    { "id": 40, "data": "2026-11-10", "descricao": "Conta de energia", "valor": 642.3,
      "categoriaId": 2, "categoria": "Energia", "fornecedorId": null, "fornecedor": null }
  ],
  "totalMesAnterior": 5810.0,
  "categorias": [
    { "categoriaId": 2, "categoria": "Energia", "valor": 642.3, "media": 480.0, "foraDoPadrao": true }
  ]
}
```

- `itens`: todas as despesas do mês (sem paginação; o front ordena da mais recente para a mais antiga).
- `totalMesAnterior`: soma do mês anterior (`0` se não houver), usado na variação do card "Total do mês".
- `categorias`: uma linha por categoria **com despesa no mês**.
  - `media`: `fn_media_despesa_categoria(categoria, primeiro dia do mês, DESPESA_MESES_MEDIA)`.
  - `foraDoPadrao`: `valor > media × (1 + DESPESA_LIMITE_PERCENTUAL / 100)` e `media > 0`
    (mesma regra do alerta `DESPESA_FORA_PADRAO`).

### `POST /despesas` → `201`  ·  `PUT /despesas/{id}` → `200`

```json
{ "descricao": "Conta de energia", "valor": 642.3, "data": "2026-11-10", "categoriaId": 2, "fornecedorId": null }
```

- Obrigatórios: `descricao`, `valor` (> 0), `data` (não pode ser futura) e `categoriaId`. `fornecedorId` é opcional.
- `usuario_id`: o usuário logado que registrou o lançamento.
- O resumo mensal reavalia a regra de despesa fora do padrão a cada consulta. A API publica um evento após criar, editar ou excluir para integração com o motor de alertas.

### `DELETE /despesas/{id}` → `204`

Despesa não tem histórico dependente, então pode ser excluída de verdade (o front pede confirmação).

### Categorias de despesa

Mesmo formato das categorias de produto, na rota `/categorias-despesa`:

| Rota | Corpo | Resposta |
|---|---|---|
| `GET /categorias-despesa` | – | `[ { "id": 1, "nome": "Aluguel", "ativo": true } ]` (só ativas, ordem alfabética) |
| `POST /categorias-despesa` | `{ "nome": "Embalagens" }` | `201` com a categoria |
| `PUT /categorias-despesa/{id}` | `{ "nome": "Embalagens e sacolas" }` | `200` com a categoria |
| `PATCH /categorias-despesa/{id}/inativar` | – | `204` |

---

## Relatórios

Só ADMINISTRADOR. Todos recebem `inicio` e `fim` (`AAAA-MM-DD`, inclusive). Vendas canceladas
ficam de fora de todos os valores, exceto a coluna `canceladas`. O front monta a tabela, os
totais, o CSV e a impressão a partir destas respostas.

### `GET /relatorios/vendas?inicio=&fim=&agrupamento=DIA|SEMANA|MES`

```json
{
  "linhas": [ { "periodo": "2026-11-23", "vendas": 11, "faturamento": 812.4, "descontos": 12.0, "canceladas": 1 } ],
  "porFormaPagamento": [ { "formaPagamento": "PIX", "vendas": 120, "valor": 9800.0 } ]
}
```

- `periodo`: `DIA` → a data; `SEMANA` → a data da segunda-feira da semana; `MES` → `"2026-11"`.
- Em ordem cronológica. Períodos sem venda podem ser omitidos.

### `GET /relatorios/curva-abc?inicio=&fim=`

Calculada sobre a view `vw_vendas_produto_dia`, em ordem decrescente do valor bruto dos itens, antes do desconto da venda.

```json
[ { "produtoId": 3, "codigo": "1042", "descricao": "Queijo Canastra (kg)", "categoria": "Frios e queijos",
    "quantidade": 48, "valor": 3360.0, "percentual": 18.2, "acumulado": 18.2, "classe": "A" } ]
```

`classe` segue `ABC_LIMITE_A` (80) e `ABC_LIMITE_B` (95) da tabela `parametro`.

### `GET /relatorios/despesas?inicio=&fim=`

```json
[ { "categoria": "Energia", "lancamentos": 2, "total": 1284.6, "percentual": 21.5 } ]
```

`percentual` = participação da categoria no total de despesas do período.

### `GET /relatorios/resultado?inicio=&fim=`

Uma linha por mês do intervalo, em ordem cronológica.

```json
[ { "mes": "2026-11", "faturamento": 18450.9, "custoMercadoria": 10230.0, "despesas": 6230.0 } ]
```

- `custoMercadoria`: estimativa pela soma de `quantidade × preco_custo` dos itens vendidos no mês. Usa o custo atual do catálogo, pois o custo histórico ainda não é armazenado no item da venda.
- O front calcula resultado (`faturamento − custoMercadoria − despesas`) e margem.

### Posição do estoque

Não tem rota própria: usa o `GET /produtos` (só os do tipo `FISICO`).

---

## Usuários

Só ADMINISTRADOR. Senhas sempre com BCrypt; a API **nunca** devolve senha nem hash.

### `GET /usuarios`

Todos, ativos e inativos (o front filtra).

```json
[ { "id": 2, "nome": "Ana Júlia Nunes Souza", "email": "ana@comercioagil.com.br", "perfil": "ADMINISTRADOR",
    "ativo": true, "ultimoAcesso": "2026-11-24T08:10:00", "criadoEm": "2026-11-01T09:00:00" } ]
```

`ultimoAcesso` é `null` se a pessoa nunca entrou (atualizar a cada login).

### `POST /usuarios` → `201`  ·  `PUT /usuarios/{id}` → `200`

```json
{ "nome": "Carlos Lima", "email": "carlos@comercioagil.com.br", "perfil": "OPERADOR", "senha": "k7Hq2mPx4n" }
```

- `senha` só no POST (8+ caracteres, com letra e número). No PUT vão só `nome`, `email` e `perfil`.
- E-mail repetido → `422` com `campos.email`.
- Ninguém pode tirar o próprio perfil de administrador → `422`.

### `PATCH /usuarios/{id}/senha` → `204`

```json
{ "senha": "Nova2senha" }
```

Redefinição feita pelo administrador. Mesma regra de senha.

### `PATCH /usuarios/{id}/inativar` → `204`  ·  `PATCH /usuarios/{id}/reativar` → `204`

- Inativo não consegue fazer login; o histórico (vendas, movimentações) continua.
- Não pode inativar a si mesmo nem o **último administrador ativo** → `422` com mensagem clara.

## Regras e limites (parâmetros)

Só ADMINISTRADOR. Tabela `parametro`.

| Rota | Corpo | Resposta |
|---|---|---|
| `GET /parametros` | – | `[ { "chave": "RUPTURA_DIAS_LIMITE", "valor": 3, "descricao": "..." } ]` |
| `PUT /parametros` | `[ { "chave": "RUPTURA_DIAS_LIMITE", "valor": 5 } ]` (só os alterados) | `204` |

- Chaves usadas pela tela: `MEDIA_MOVEL_DIAS` (3–60), `RUPTURA_DIAS_LIMITE` (1–30), `REPOSICAO_DIAS_COBERTURA` (1–90),
  `DESPESA_MESES_MEDIA` (1–12), `DESPESA_LIMITE_PERCENTUAL` (5–200), `ABC_LIMITE_A` (50–90), `ABC_LIMITE_B` (60–99, maior que A)
  e `DESCONTO_LIMITE_OPERADOR` (0–100, % do subtotal que o operador pode dar de desconto).
- `DESCONTO_LIMITE_OPERADOR` é criado na inicialização do back se o banco ainda não tiver (bancos antigos).
- Fora da faixa ou chave desconhecida → `422` com `campos.<CHAVE>`.
- Depois de salvar, **recalcular os alertas** (RN07), para o sino já refletir os novos limites.

---

## Autenticação (implementada no front, desligada até o back ficar pronto)

| Rota | Corpo | Resposta |
|---|---|---|
| `POST /auth/login` | `{ "email": "...", "senha": "..." }` | `200` com `{ "id", "nome", "email", "perfil" }` + cookie HttpOnly com o JWT |
| `GET /auth/me` | – | `200` com o mesmo objeto, ou `401` |
| `POST /auth/logout` | – | `204` e apaga o cookie |

`perfil`: `ADMINISTRADOR` ou `OPERADOR`. O front nunca lê o token: depende só do cookie.
