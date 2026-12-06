# Design de Software

> Projeto Integrador 2026-2 · Engenharia de Software · SENAI FATESG
## 1. Arquitetura

Organizamos o Mercato em duas camadas de aplicação: a interface web e a API. O NGINX serve os arquivos do React e encaminha as requisições de `/api/*` ao Spring Boot na mesma origem. O MySQL roda em um contêiner próprio e guarda os dados do sistema.

```text
Navegador ──HTTP (demo)──▶ NGINX (container frontend)
                      ├── /        → arquivos estáticos do React (build do Vite)
                      └── /api/*   → Spring Boot (container backend) ──JDBC──▶ MySQL (container db)
```

| Componente | Responsabilidade |
| --- | --- |
| Frontend (React + Tailwind) | Telas, validação de formulários, controle de interface por perfil e chamadas à API com cookie de sessão |
| NGINX | Proxy reverso, entrega de arquivos estáticos, cabeçalhos de segurança e páginas de erro genéricas |
| Backend (Spring Boot) | Regras de negócio, autenticação/autorização, motor de regras inteligentes e árvore AVL do catálogo |
| MySQL | Persistência, integridade (FK, CHECK, triggers), rotinas transacionais (procedures) e views gerenciais |

**Camadas do back-end (por módulo):** `Controller` (HTTP) → `Service` (regras de negócio e transações) → `Repository` (JPA / consultas SQL via `JdbcClient`), apoiados por `DTO` (records) e, no módulo de categorias, por um `Mapper` (MapStruct).

O ambiente de demonstração utiliza HTTP na porta 80 (`COOKIE_SEGURO=false`); para implantação em produção, habilita-se HTTPS com cookies `Secure` e restrição das portas expostas. O MySQL mantém a fonte de verdade dos dados.

## 2. Decisões de design

Escolhemos estes componentes e práticas para manter as regras de negócio no back-end, preservar o histórico do empório e facilitar a manutenção.

| Decisão | Motivo |
| --- | --- |
| Spring Boot | Domínio prévio da equipe, maior disponibilidade de material de apoio e aderência à arquitetura em camadas com Hibernate |
| MySQL | Gratuito, leve em containers Docker e compatível com views, functions, stored procedures, triggers e transações ACID |
| Venda + baixa de estoque em uma **transação** | `VendaService.registrar` bloqueia os produtos em ordem determinística, valida saldo e desconto e persiste venda, itens e saída de estoque de forma atômica |
| Regras de estoque em **triggers** | Garante a integridade do saldo para qualquer escrita no banco, evitando estoque negativo mesmo fora da API |
| JWT em **cookie HttpOnly + SameSite=Strict** | O navegador envia o cookie nas requisições. O atributo HttpOnly impede que scripts da página leiam o token |
| Regras inteligentes como **classes Java puras** (`inteligencia/`) | Facilitam testes unitários isolados sem banco de dados e devolvem justificativa explícita (dados de entrada, regra aplicada e resultado) |
| Recálculo por **evento** (`DadosAlteradosEvent`) | Atualiza alertas após alterações relevantes (vendas, despesas, movimentações), na inicialização da aplicação e diariamente às 00h05 (RN07) |
| **Árvore AVL** própria para o catálogo | Atende à disciplina de Estrutura de Dados II, indexando produtos por nome normalizado, palavras da descrição e código com busca de intervalo `O(log n + k)` |
| Inativação em vez de exclusão | Preserva a integridade referencial e o histórico de vendas e movimentações (RN06) |
| React em JavaScript + Tailwind CSS, **sem CDN** | Servimos as fontes com a aplicação e centralizamos os tokens da identidade visual em `tailwind.config.js` |

### 2.1 Catálogo e árvore AVL

`CatalogoProdutos` carrega os produtos ativos do banco e indexa seus identificadores em três árvores AVL: nome normalizado, palavras da descrição e código. A busca por prefixo consulta intervalos e combina os resultados das palavras pesquisadas. Preço e estoque atual são consultados no banco no momento do uso, garantindo que o saldo exibido e validado na venda esteja sempre atualizado. Alterações no cadastro de produtos disparam a recarga do catálogo.

### 2.2 Regras inteligentes

| Regra | Dados e cálculo | Resultado |
| --- | --- | --- |
| Reposição | Saldo ≤ mínimo; quantidade = `max(1, ceil(consumo diário × dias de cobertura) + mínimo − saldo)` | Sugestão de compra |
| Ruptura | Média móvel = soma das vendas na janela ÷ tamanho da janela; dias restantes = saldo ÷ média (quando positiva) | Alerta quando os dias restantes ficam abaixo do limite configurado |
| Curva ABC | Ordenação por valor vendido decrescente; participação = valor ÷ total × 100; classe definida pelo acumulado anterior ao item conforme limites A e B | Classificação A, B ou C e participação acumulada |
| Despesa fora do padrão | Total mensal da categoria > média histórica positiva × `(1 + limite percentual ÷ 100)` | Alerta por categoria com percentual de variação |

As classes `RegraReposicao`, `RegraRiscoRuptura`, `ClassificacaoAbc` e `RegraDespesaForaDoPadrao` isolam o cálculo da camada de persistência. `MotorDeAlertas` consolida os dados do banco e grava as recomendações com suas justificativas. `RecalculoAlertas` escuta eventos após o commit das transações e agenda o recálculo periódico diário. O perfil **Operador** visualiza alertas de reposição e ruptura; o **Administrador** acessa todos os alertas e configura os parâmetros das regras.

## 3. Modelagem UML

Modelamos o registro de venda como fluxo principal. Os cinco diagramas e suas fontes editáveis estão em [`docs/documentacao-tecnica/uml/`](uml/README.md), na mesma pasta deste documento. O índice indica os arquivos SVG, PNG e as fontes DOT ou Python de cada diagrama.

| Diagrama | Arquivo | Escopo |
| --- | --- | --- |
| Casos de uso | [`uml/casos-de-uso.svg`](uml/casos-de-uso.svg) | Atores: Administrador e Operador |
| Atividades | [`uml/atividades-venda.svg`](uml/atividades-venda.svg) | Fluxo principal: registrar venda |
| Sequência | [`uml/sequencia-venda.svg`](uml/sequencia-venda.svg) | Front-end → API → transação MySQL → triggers |
| Classes | [`uml/classes.svg`](uml/classes.svg) | Entidades, DTOs, repositórios e serviços principais |
| Implantação | [`uml/implantacao.svg`](uml/implantacao.svg) | Containers NGINX, Spring Boot e MySQL |

- **Casos de uso:** administrador e operador autenticam-se, consultam o catálogo e registram vendas; o administrador também gerencia produtos, categorias, fornecedores, estoque, despesas, usuários, relatórios, parâmetros e cancelamento de vendas. Ambos consultam alertas conforme as permissões do perfil.
- **Atividades:** selecionar itens → validar itens, forma de pagamento e desconto → verificar saldo disponível → confirmar venda e movimentar estoque (ou rejeitar sem persistir) → consultar resultado.
- **Sequência:** interface → `VendaController` → `VendaService` → repositórios → MySQL/triggers → retorno à interface; publicação de `DadosAlteradosEvent` após confirmação.
- **Classes:** `VendaService` utiliza `VendaRepository`, `ProdutoRepository`, `ClienteRepository` e `ApplicationEventPublisher`; `CatalogoProdutos` utiliza `ArvoreAVL` e `ProdutoRepository`; `RecalculoAlertas` aciona `MotorDeAlertas`.

## 4. Fluxo funcional e evidências

No nosso fluxo de venda, o administrador cadastra os produtos e registra as entradas de estoque. O operador abre **Nova venda**, pesquisa o produto, informa a quantidade e escolhe a forma de pagamento. Ao confirmar, a API valida os itens, o saldo e o desconto. O registro da venda e a saída de estoque ocorrem na mesma transação, e as triggers do MySQL atualizam o saldo.

A interface limita a quantidade ao estoque disponível. A API também valida o saldo ao receber uma venda e rejeita saldo insuficiente com HTTP 422. O cenário CT02 verificou as duas barreiras: o bloqueio na interface e a recusa pelo servidor.

### Telas atuais do Mercato

![Painel administrativo](../identidade-visual/telas/telas-versao-02-mercato/perfil-adm/png-telas-separadas/02%20-%20Painel%20administrativo%20-%20recorte.png)

![Nova venda no perfil Operador](../identidade-visual/telas/telas-versao-02-mercato/perfil-operador/png-telas-separadas/03%20-%20Vendas%20-%20Nova%20venda.png)

### CT01 — Venda com estoque suficiente

Em 06/12/2026, com o perfil Operador, registramos a venda nº 1595 de duas unidades de Café especial em grãos 250 g (código 1101), a R$ 49,90 cada. O total pago via PIX foi de R$ 99,80. Conferimos a confirmação da venda e a queda do estoque de 10 para 8 unidades.

![CT01 — confirmação da venda nº 1595](../identidade-visual/telas/telas-versao-02-mercato/testes/ct01/ct01-05-confirmacao.png)

![CT01 — estoque final de 8 unidades](../identidade-visual/telas/telas-versao-02-mercato/testes/ct01/ct01-07-estoque-final.png)

### CT02 — Venda bloqueada pelo limite de estoque

Na mesma sessão, tentamos selecionar 9 unidades quando restavam 8. A interface limitou a quantidade ao estoque disponível. Descartamos a operação e conferimos que o saldo continuou em 8 unidades.

Em seguida, simulamos dois caixas ao mesmo tempo: o caixa A colocou no carrinho as 5 unidades disponíveis, e o caixa B vendeu 1 unidade antes. Quando o caixa A finalizou, o servidor recusou a venda com a mensagem “Estoque insuficiente de Café especial em grãos 250 g: pedido 5, disponível 4.”, e nenhuma venda nova foi gravada.

![CT02 — limite de estoque na interface](../identidade-visual/telas/telas-versao-02-mercato/testes/ct02/ct02-01-limite.png)

![CT02 — confirmação de descarte da operação](../identidade-visual/telas/telas-versao-02-mercato/testes/ct02/ct02-02-descarte.png)

![CT02 — recusa da venda pelo servidor](../identidade-visual/telas/telas-versao-02-mercato/testes/ct02/ct02-03-rejeicao-servidor.png)

## 5. Proteção de dados e privacidade (LGPD)

Usamos os dados cadastrais para identificar clientes e vincular vendas quando o cliente é informado. No cadastro, o campo de consentimento indica se o cliente aceitou receber contato. Em uma implantação real, o empório precisa definir as bases legais de cada finalidade, os prazos de retenção e o canal de atendimento aos titulares.

| Dados | Finalidade e acesso |
| --- | --- |
| Nome do cliente | Identificação no cadastro e vínculo com vendas. Disponível aos perfis autorizados. |
| CPF opcional | Identificação complementar. O banco guarda o valor cifrado com `AES-256-GCM`. A API retorna o CPF mascarado. |
| Telefone e e-mail do cliente | Contato conforme a preferência registrada no cadastro. O Administrador pode consultar os dados completos. O Operador recebe os valores mascarados. |
| Nome, e-mail e senha da conta | Identificação e autenticação. O Administrador gerencia as contas. A aplicação guarda apenas o hash BCrypt da senha, com custo 12, e omite esse campo nas respostas. |

Mantemos o JWT em cookie HttpOnly com SameSite=Strict. Para a implantação com HTTPS, definimos `COOKIE_SEGURO=true`. A chave de cifragem do CPF é fornecida ao ambiente por `CRIPTO_CHAVE`. Os scripts em `database/backup/` cifram os backups e verificam sua integridade. Na operação, precisamos controlar o acesso às chaves e cópias de segurança e aplicar os prazos de retenção e descarte definidos para o serviço.

## 6. Referências internas

[Requisitos](requisitos.md) · [Testes](testes.md) · [Implantação](implantacao.md) · [Contrato da API](api-contrato.md).

## Apêndice — Diagramas UML

### Casos de uso

![Casos de uso do Mercato](uml/casos-de-uso.svg)

### Atividades

![Atividades do registro de venda](uml/atividades-venda.svg)

### Sequência

![Sequência do registro de venda](uml/sequencia-venda.svg)

### Classes

![Classes dos módulos principais](uml/classes.svg)

### Implantação

![Implantação do Mercato com Docker Compose](uml/implantacao.svg)
