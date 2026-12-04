# Design de Software

> Design de Software (Parte II). Consulte o [índice UML atual](../uml/README.md). Os caminhos na seção 3 correspondem aos novos arquivos de diagramas previstos para `uml/`.

## 1. Arquitetura

Aplicação em **duas camadas conteinerizadas** (padrão DS-059), atrás de um **proxy reverso NGINX** que serve o front e encaminha `/api` ao back-end, deixando tudo na mesma origem.

```
Navegador ──HTTP (demo)──▶ NGINX (container frontend)
                      ├── /        → arquivos estáticos do React (build do Vite)
                      └── /api/*   → Spring Boot (container backend) ──JDBC──▶ MySQL (container db)
```

| Componente | Responsabilidade |
| --- | --- |
| Frontend (React + Tailwind) | Telas, validação básica de formulário, chamada à API com cookie de sessão |
| NGINX | Proxy reverso, arquivos estáticos, cabeçalhos de segurança, páginas de erro genéricas |
| Backend (Spring Boot) | Regras de negócio, autenticação/autorização, motor de regras inteligentes, árvore AVL do catálogo |
| MySQL | Persistência, integridade (FK, CHECK, triggers), transações (procedures), views gerenciais |

**Camadas do back-end (por módulo):** `Controller` (HTTP) → `Service` (regras, transações) → `Repository` (JPA) / procedures, mais `DTO` (records) e `Mapper` (MapStruct).


O ambiente entregue utiliza HTTP na porta 80; HTTPS é requisito para produção, não uma configuração presente no Compose original. O acesso ao banco combina JPA e consultas SQL via `JdbcClient`, conforme o módulo. O MySQL mantém a fonte de verdade dos dados.

## 2. Decisões de design

| Decisão | Motivo |
| --- | --- |
| Spring Boot em vez de Quarkus (DS-059) | Equipe já conhece; mais material de estudo; mesma arquitetura em camadas e Hibernate |
| MySQL em vez de SQL Server (DS-059) | Gratuito, leve no Docker, suporta views, procedures, functions, triggers e transações ACID |
| Venda + baixa de estoque em uma **transação MySQL** | A API bloqueia os produtos, valida saldo e desconto e usa as triggers para gravar total e saldo. A procedure SQL permanece disponível para a demonstração da disciplina. |
| Regras de estoque em **triggers** | A regra vale para qualquer caminho de escrita, não só para a API |
| JWT em **cookie HttpOnly + SameSite=Strict** | Exigência DS-059 (sem localStorage); reduz a exposição do token a scripts; não elimina XSS ou todos os riscos de CSRF |
| Regras inteligentes como **classes Java puras** (`inteligencia/`) | Testáveis sem banco; cada uma devolve a justificativa (entrada, regra e resultado) |
| Recálculo por **evento** (`DadosAlteradosEvent`) | Recálculo após alterações relevantes, na inicialização e diariamente às 00h05 (RN07) |
| **Árvore AVL** própria para o catálogo | Exigência de ED II; índices por nome, palavra e código; consulta de intervalo O(log n + k), além de filtragem e ordenação |
| Inativação em vez de exclusão | Preserva o histórico de vendas (RN06) |
| React em JavaScript + Tailwind, **sem CDN** | DS-059/FO-358; tokens da identidade visual centralizados no `tailwind.config.js` |


### 2.1 Catálogo e árvore AVL

`CatalogoProdutos` carrega produtos ativos do banco e indexa seus identificadores em três árvores AVL: nome normalizado, palavras da descrição e código. A busca por prefixo consulta intervalos e combina resultados de palavras. Preço e estoque são consultados no banco no momento do uso, evitando tratar o índice como fonte de saldo. Alterações de produto provocam recarga do catálogo.

### 2.2 Regras inteligentes

| Regra | Dados e cálculo | Resultado |
| --- | --- | --- |
| Reposição | Saldo ≤ mínimo; quantidade = máximo de 1 e (consumo diário × dias de cobertura, arredondado para cima + mínimo − saldo) | Sugestão de compra |
| Ruptura | Média móvel = soma das vendas na janela ÷ tamanho da janela; dias restantes = saldo ÷ média, quando positiva | Alerta quando dias restantes ficam abaixo do limite |
| Curva ABC | Ordena valor vendido decrescente; participação = valor ÷ total × 100; classe definida pelo acumulado anterior ao item, conforme limites A e B | Priorização e participação acumulada |
| Despesa fora do padrão | Total mensal > média histórica positiva × (1 + limite percentual ÷ 100) | Alerta por categoria e percentual de variação |

As classes `RegraReposicao`, `RegraRiscoRuptura`, `ClassificacaoAbc` e `RegraDespesaForaDoPadrao` separam cálculo de persistência. `MotorDeAlertas` utiliza dados do banco e registra recomendações com justificativas. `RecalculoAlertas` responde a eventos após confirmação de transações e agenda recálculo periódico; falhas são registradas no log para nova tentativa futura. O operador acessa alertas de reposição e ruptura; o administrador acessa todos e configura os limites.

## 3. Modelagem UML

| Diagrama | Arquivo | Observação |
| --- | --- | --- |
| Casos de uso | `uml/casos-de-uso.*` | Atores: Administrador, Operador |
| Atividades | `uml/atividades-venda.*` | Fluxo principal: registrar venda |
| Sequência | `uml/sequencia-venda.*` | Front → API → transação MySQL → triggers |
| Classes | `uml/classes.*` | Entidades e serviços principais |
| Implantação | `uml/implantacao.*` | Containers NGINX, Spring Boot e MySQL |


O fluxo principal modelado é o **registro de venda**. Os arquivos da tabela são nomes previstos para os diagramas; na versão original inspecionada, a pasta UML contém apenas seu README. A modelagem abaixo serve de base para a elaboração dos diagramas finais.

**Casos de uso:** administrador e operador autenticam-se, consultam catálogo e registram vendas; administrador mantém produtos, categorias, fornecedores, estoque, despesas, usuários, relatórios e cancela vendas. Ambos consultam alertas conforme perfil.

**Atividades:** selecionar itens → validar itens, pagamento e desconto → verificar saldo → confirmar e movimentar estoque ou rejeitar sem persistir → consultar resultado.

**Sequência:** interface → `VendaController` → `VendaService` → repositórios → MySQL/triggers → retorno à interface; evento de alteração após confirmação.

**Classes:** `VendaService` depende de `VendaRepository`, `ProdutoRepository`, `ClienteRepository` e `ApplicationEventPublisher`; `CatalogoProdutos` utiliza `ArvoreAVL` e `ProdutoRepository`; `RecalculoAlertas` utiliza `MotorDeAlertas`.

## 4. Fluxo funcional (demonstração)


1. Entrar como administrador e cadastrar ou selecionar categoria e produto físico ativo.
2. Registrar entrada de estoque e consultar o saldo no módulo de produtos.
3. Entrar como operador, abrir Nova venda, pesquisar o produto pelo catálogo e selecionar a quantidade.
4. Escolher PIX, dinheiro ou cartão e informar desconto permitido, se necessário.
5. Finalizar: `VendaService.registrar` valida cliente, itens, estoque e desconto, bloqueia produtos em ordem de ID, grava venda e itens e registra saídas de estoque na mesma transação. As triggers atualizam saldo e total.
6. Consultar a venda registrada e o saldo atualizado. Como administrador, consultar painel e relatórios.
7. Para demonstrar rejeição, tentar quantidade superior ao saldo. A API retorna erro de negócio e não persiste a operação.
8. Para demonstrar inteligência, reduzir o saldo até o mínimo e consultar a recomendação de reposição, com dados, regra e resultado.

**Evidências:** as capturas da interface em execução devem ser anexadas após a demonstração. Os resultados de API já registrados pela equipe estão em [testes.md](../testes.md).

## 5. Proteção de dados e privacidade (LGPD)

| Dado pessoal | Finalidade | Onde fica | Quem acessa | Proteção |
| --- | --- | --- | --- | --- |
| Nome do cliente | Identificar o cliente no cadastro e vincular suas vendas | `cliente.nome` | Administrador e Operador | Acesso autenticado |
| CPF do cliente (opcional) | Identificação complementar no cadastro | `cliente.cpf_cifrado` | Administrador e Operador recebem apenas o CPF mascarado pela API | Criptografia **AES-256-GCM** no armazenamento (`CriptoConverter`) |
| Telefone e e-mail do cliente | Contato, com consentimento | `cliente` | Admin; Operador vê mascarado | `vw_cliente_mascarado`, campo `consentimento` |
| Nome, e-mail e senha do usuário | Identificação e autenticação | `usuario` | Administrador gerencia contas; senha não é retornada | Senha com **BCrypt** |


**Justificativa de aplicabilidade:** o cadastro de clientes e usuários prevê informações associadas a pessoas naturais. Assim, embora os dados de demonstração sejam fictícios, a aplicação foi projetada para um contexto em que a LGPD é relevante. A documentação original propõe execução de contrato (art. 7º, V) para dados necessários à venda e consentimento (art. 7º, I) para contato, a validar conforme a finalidade real do tratamento.

**Medidas implementadas:** hash BCrypt com custo 12, JWT em cookie HttpOnly/SameSite Strict, controle de acesso por perfil, CPF cifrado com AES-GCM (chave de 32 bytes conforme configuração prevista), CPF mascarado nas respostas e mascaramento de contatos para operador. A conta de aplicação possui permissões próprias no banco. O script de backup usa criptografia AES-256-CBC com PBKDF2 e gera checksum SHA-256.

**Políticas a operacionalizar:** limitar coleta ao necessário, definir prazos de retenção dos dados de negócio, permitir atendimento a solicitações dos titulares e definir responsáveis por incidentes. A retenção de 15 dias do backup não equivale a um prazo de retenção de dados pessoais. Não há comprovação de um fluxo automatizado de atendimento a titulares ou de conformidade integral com a LGPD.

**Limites do ambiente atual:** HTTP local, CSRF desabilitado e cookie Secure desativado no Compose; produção exige HTTPS, revisão de segurança e restrição das portas expostas.

## 6. Referências internas

[Requisitos](requisitos.md) · [Testes](../testes.md) · [Implantação](../implantacao.md) · [Contrato da API](../api-contrato.md).
