# Design de Software

> Design de Software (Parte II). Consulte o [índice dos diagramas UML](uml/README.md) para abrir as imagens e as fontes editáveis.

## 1. Arquitetura

O Mercato foi estruturado em **duas camadas conteinerizadas** (padrão DS-059), atrás de um **proxy reverso NGINX** que serve a interface web e encaminha as requisições `/api/*` ao back-end, mantendo aplicação e API na mesma origem.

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

**Camadas do back-end (por módulo):** `Controller` (HTTP) → `Service` (regras de negócio e transações) → `Repository` (JPA / consultas SQL via `JdbcClient`), apoiados por `DTO` (records) e `Mapper` (MapStruct).

O ambiente de demonstração utiliza HTTP na porta 80 (`COOKIE_SEGURO=false`); para implantação em produção, habilita-se HTTPS com cookies `Secure` e restrição das portas expostas. O MySQL mantém a fonte de verdade dos dados.

## 2. Decisões de design

| Decisão | Motivo |
| --- | --- |
| Spring Boot em vez de Quarkus (DS-059) | Domínio prévio da equipe, maior disponibilidade de material de apoio e aderência à arquitetura em camadas com Hibernate |
| MySQL em vez de SQL Server (DS-059) | Gratuito, leve em containers Docker e compatível com views, functions, stored procedures, triggers e transações ACID |
| Venda + baixa de estoque em uma **transação** | `VendaService.registrar` bloqueia os produtos em ordem determinística, valida saldo e desconto e persiste venda, itens e saída de estoque de forma atômica |
| Regras de estoque em **triggers** | Garante a integridade do saldo para qualquer escrita no banco, evitando estoque negativo mesmo fora da API |
| JWT em **cookie HttpOnly + SameSite=Strict** | Atende à diretriz DS-059 (sem uso de `localStorage` ou `sessionStorage`), protegendo o token contra leitura por scripts no navegador |
| Regras inteligentes como **classes Java puras** (`inteligencia/`) | Facilitam testes unitários isolados sem banco de dados e devolvem justificativa explícita (dados de entrada, regra aplicada e resultado) |
| Recálculo por **evento** (`DadosAlteradosEvent`) | Atualiza alertas após alterações relevantes (vendas, despesas, movimentações), na inicialização da aplicação e diariamente às 00h05 (RN07) |
| **Árvore AVL** própria para o catálogo | Atende à disciplina de Estrutura de Dados II, indexando produtos por nome normalizado, palavras da descrição e código com busca de intervalo `O(log n + k)` |
| Inativação em vez de exclusão | Preserva a integridade referencial e o histórico de vendas e movimentações (RN06) |
| React em JavaScript + Tailwind CSS, **sem CDN** | Segue DS-059/FO-358; fontes locais e tokens da identidade visual centralizados em `tailwind.config.js` |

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

O fluxo principal modelado é o **registro de venda**. Todos os diagramas e suas fontes editáveis (`.dot` e `.py`) estão disponíveis na pasta [`uml/`](uml/README.md):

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

O fluxo principal do sistema cobre desde o cadastro e controle de estoque até a realização de vendas e geração de recomendações:

1. **Administrador** acessa o painel gerencial, cadastra categoria/produto físico e registra entrada de estoque.
2. **Operador** acessa **Nova venda**, pesquisa o produto no catálogo (ex.: *Café especial em grãos 250 g*, código `1101`), seleciona a quantidade e a forma de pagamento (PIX, dinheiro ou cartão).
3. Ao finalizar, `VendaService.registrar` valida cliente, itens, estoque e desconto dentro de uma transação `@Transactional`, grava a venda e registra a saída no estoque; as triggers no MySQL atualizam `produto.estoque_atual`.
4. Em tentativa de quantidade superior ao saldo disponível, a interface bloqueia o incremento além do estoque e o back-end também rejeita requisições inválidas com HTTP `422` (`RegraNegocioException`), garantindo *rollback* automático.

Nos testes executados em **06/12/2026** (detalhados em [testes.md](testes.md)), o fluxo foi validado nos cenários obrigatórios:

- **CT01 (sucesso):** venda `#1595` de 2 unidades de *Café especial em grãos 250 g* (`2 × R$ 49,90 = R$ 99,80` via PIX), com estoque atualizado de **10** para **8** unidades.
- **CT02 (rejeição por regra de negócio):** tentativa de selecionar **9** unidades com **8** em estoque, bloqueada pela interface mantendo o saldo preservado.

### Capturas da aplicação atual (Mercato)

- **Painel administrativo:**
  ![Painel administrativo do Mercato](../identidade-visual/telas/telas-versao-02-mercato/perfil-adm/png-telas-separadas/01%20-%20Painel%20administrativo%20-%20tela%20completa.png)
- **Nova venda (fluxo do operador — CT01):**
  ![CT01 - Quantidade e pagamento](../identidade-visual/telas/telas-versao-02-mercato/testes/ct01/ct01-03-quantidade.png)
- **Confirmação da venda #1595 (CT01):**
  ![CT01 - Confirmação da venda](../identidade-visual/telas/telas-versao-02-mercato/testes/ct01/ct01-05-confirmacao.png)
- **Bloqueio por limite de estoque (CT02):**
  ![CT02 - Limite de estoque na interface](../identidade-visual/telas/telas-versao-02-mercato/testes/ct02/ct02-01-limite.png)

O conjunto completo de capturas dos perfis Administrador e Operador está organizado em [`docs/identidade-visual/telas/telas-versao-02-mercato/`](../identidade-visual/telas/telas-versao-02-mercato/), e as evidências passo a passo dos cenários encontram-se em [testes.md](testes.md).

## 5. Proteção de dados e privacidade (LGPD)

| Dado pessoal | Finalidade | Onde fica | Quem acessa | Proteção |
| --- | --- | --- | --- | --- |
| Nome do cliente | Identificar o cliente no cadastro e vincular suas vendas | `cliente.nome` | Administrador e Operador | Acesso autenticado por perfil |
| CPF do cliente (opcional) | Identificação complementar no cadastro | `cliente.cpf_cifrado` | Administrador e Operador recebem apenas o CPF mascarado pela API | Criptografia **AES-256-GCM** (`CriptoConverter`) |
| Telefone e e-mail do cliente | Contato, mediante consentimento | `cliente` | Administrador; Operador visualiza mascarado | `vw_cliente_mascarado` e campo `consentimento` |
| Nome, e-mail e senha do usuário | Identificação e autenticação no sistema | `usuario` | Administrador gerencia contas; a senha nunca é retornada | Hash **BCrypt** (custo `12`) |

- **Enquadramento e bases legais:** o sistema trata dados pessoais de clientes e operadores. Na operação prevista, o tratamento apoia-se na execução de contrato para os dados necessários ao registro de vendas (art. 7º, V da LGPD) e no consentimento do titular para comunicações de contato (art. 7º, I).
- **Controles técnicos implementados:**
  - Senhas armazenadas com `BCryptPasswordEncoder(12)` (`SecurityConfig`).
  - Autenticação stateless via JWT em cookie `HttpOnly` com `SameSite=Strict` (`JwtService` e `JwtCookieFilter`).
  - CPF cifrado no banco com `AES/GCM/NoPadding` (`CriptoConverter`, chave configurada via variável de ambiente `CRIPTO_CHAVE`) e retornado mascarado pela API.
  - Mascaramento de contatos de clientes para o perfil Operador (`vw_cliente_mascarado`) e usuário de aplicação no MySQL com privilégios restritos.
  - Scripts de backup em `database/backup/` com cifragem `AES-256-CBC` (`PBKDF2`) e verificação de integridade por `SHA-256`.
- **Práticas operacionais para ambiente de produção:** ativar HTTPS com `COOKIE_SEGURO=true`, definir política de retenção e descarte dos dados de negócio (distinta da janela de retenção de backups) e manter canal de atendimento às solicitações dos titulares.

## 6. Referências internas

[Requisitos](requisitos.md) · [Testes](testes.md) · [Implantação](implantacao.md) · [Contrato da API](api-contrato.md).
