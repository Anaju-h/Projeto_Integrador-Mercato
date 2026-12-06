# Backend – API do Mercato

Java 21 · Spring Boot 3 · Spring Security (JWT em cookie) · JPA/Hibernate · JdbcClient · MapStruct · Maven.

```bash
mvn spring-boot:run      # http://localhost:8080/api (precisa do banco: docker compose up db)
mvn test                 # testes da árvore AVL, do catálogo de produtos e das regras inteligentes
```

No Docker Compose, a API roda no container `ca-backend` e é acessada pelo NGINX em `http://localhost/api`.

## Pacotes

Cada módulo segue as mesmas camadas: `Controller` (HTTP) → `Service` (regras de negócio e transações) → `Repository` (JPA ou SQL com `JdbcClient`), com DTOs em `record`.

| Pacote | Conteúdo |
| --- | --- |
| `seguranca` | Login, logout e sessão (`/auth/me`); JWT em cookie HttpOnly; perfis; criação do administrador e do operador iniciais |
| `usuario` | Gestão de usuários e perfis (somente administrador) |
| `categoria` | Categorias de produto, com inativação; usa MapStruct |
| `produto` | Produtos e serviços; catálogo em árvores AVL (`CatalogoProdutos`) para listagem e busca por palavra ou código |
| `estoque` | Entradas e saídas manuais com motivo e histórico por período |
| `cliente` | Clientes com CPF cifrado (AES-256-GCM) e dados mascarados para o operador |
| `fornecedor` | Fornecedores (somente administrador) |
| `venda` | Registro de venda com baixa de estoque na mesma transação, limite de desconto do operador, cancelamento e exportação |
| `despesa` | Despesas e categorias de despesa (somente administrador) |
| `painel` | Indicadores do painel por período |
| `relatorio` | Relatórios gerenciais (vendas, curva ABC, despesas, resultado e estoque) |
| `inteligencia` | Regras de reposição, risco de ruptura, curva ABC e despesa fora do padrão; `MotorDeAlertas` |
| `alerta` | Consulta e situação dos alertas, parâmetros das regras e recálculo por evento e diário |
| `estrutura` | `ArvoreAVL` genérica (Estrutura de Dados II) |
| `comum` | Exceções e tratador global de erros, `CriptoConverter` (LGPD), `DadosAlteradosEvent` |

## Endpoints

Todas as rotas, com perfis, filtros e formatos de resposta, estão no [contrato da API](../docs/documentacao-tecnica/api-contrato.md).

Erros de regra de negócio retornam **422** com `{ "mensagem": "..." }`, incluindo as mensagens das triggers do banco (`SQLSTATE 45000`). Acesso negado retorna **403** e não autenticado, **401**.

## Testes

| Classe | O que cobre |
| --- | --- |
| `ArvoreAVLTest` | Balanceamento, ordem, intervalo, remoção e inserção de 100.000 chaves |
| `CatalogoProdutosTest` | Ordem alfabética, busca sem acento, por várias palavras e por código, recarga do catálogo |
| `RegrasInteligentesTest` | Reposição, ruptura, despesa fora do padrão e curva ABC |
