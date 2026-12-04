# Requisitos

> Design de Software (Parte I) e Banco de Dados II (requisitos e modelo de negócio).

## 1. Problema, usuários e escopo

**Problema.** O Mercato foi desenvolvido para apoiar um empório fictício que controla vendas, estoque e despesas em planilhas e anotações dispersas. A falta de integração gera retrabalho, inconsistência de saldos, dificuldade para identificar produtos com estoque baixo e pouca visibilidade financeira.


**Segmento escolhido:** comércio varejista, com foco em **empórios e mercearias gourmet**. O negócio comercializa produtos como queijos, cafés, azeites e itens de mercearia. O sistema diferencia produtos físicos, sujeitos ao controle de estoque em unidades inteiras, de serviços, que não geram baixa de estoque.

**Usuários**

| Perfil | Quem é | O que faz |
| --- | --- | --- |
| Administrador | Dono(a) ou gerente | Tudo: cadastros sensíveis, preços, despesas, painel gerencial, relatórios, usuários |
| Operador | Funcionário(a) do caixa | Registra vendas, consulta produtos e estoque, cadastra e atualiza clientes, consulta alertas de reposição e ruptura |

**Escopo**
- Dentro: autenticação e perfis; cadastros (produtos/serviços, categorias, clientes, fornecedores); estoque; vendas; despesas; painel; alertas inteligentes; relatórios.
- Fora: emissão fiscal (NF-e), integração bancária/pagamentos, multiempresa, app mobile nativo, controle por lote e validade, venda fracionada por peso e novas vendas a prazo.

## 2. Modelo de negócio


O administrador mantém os cadastros de fornecedores, categorias e produtos. Ao receber mercadorias, registra a entrada de estoque. O operador consulta o catálogo, seleciona os itens, informa o pagamento e confirma a venda. O sistema calcula o total e registra a saída dos produtos físicos na mesma transação. O administrador registra despesas e acompanha os indicadores, relatórios e recomendações para orientar a reposição e o controle financeiro.

```text
Cadastros → entrada de estoque → venda → baixa de estoque
                                      ↓
Despesas ───────────────────→ painel, relatórios e alertas
```

O registro de entradas representa o recebimento de mercadorias, não um processo automatizado de compras com fornecedores.

## 3. Requisitos funcionais

| ID | Requisito | Prioridade |
| --- | --- | --- |
| RF01 | Autenticar com e-mail e senha, com perfis Administrador e Operador | Alta |
| RF02 | Manter produtos/serviços (criar, consultar, editar, inativar) | Alta |
| RF03 | Manter categorias | Alta |
| RF04 | Manter clientes | Alta |
| RF05 | Manter fornecedores | Alta |
| RF06 | Registrar entradas e saídas de estoque | Alta |
| RF07 | Registrar vendas com itens, quantidades, preços, total e data | Alta |
| RF08 | Registrar despesas com categoria, valor, data e descrição | Alta |
| RF09 | Exibir painel com faturamento por período, despesas, mais vendidos e itens abaixo do mínimo | Alta |
| RF10 | Gerar alertas e recomendações por regras explícitas, com justificativa | Alta |
| RF11 | Consultar com filtros e emitir relatórios gerenciais | Alta |
| RF12 | Gerenciar usuários e perfis | Média |
| RF13 | Cancelar vendas e devolver os produtos físicos ao estoque | Alta |
| RF14 | Configurar parâmetros das regras inteligentes e limite de desconto | Média |


## 4. Requisitos não funcionais

| ID | Requisito |
| --- | --- |
| RNF01 | Senhas armazenadas com hash seguro (BCrypt) |
| RNF02 | Dados pessoais tratados conforme a LGPD (mascaramento/criptografia) |
| RNF03 | Autenticação por JWT em cookie HttpOnly (sem localStorage) |
| RNF04 | Persistência em banco relacional com integridade referencial e transações ACID |
| RNF05 | Front e back conteinerizados, atrás de proxy reverso NGINX, sem CDN |
| RNF06 | Interface em português, responsiva, com mensagens de erro claras |
| RNF07 | Mitigar riscos de segurança; páginas de erro genéricas (não implica auditoria completa OWASP) |
| RNF08 | Backup diário criptografado com retenção de 15 dias, mediante agendamento externo |

## 5. Regras de negócio

| ID | Regra | Onde é garantida |
| --- | --- | --- |
| RN01 | Produto tem identificador único, descrição, preço não negativo e categoria | `produto` (UNIQUE, CHECK, FK) + validação da API |
| RN02 | Venda tem ao menos um item; total = soma dos subtotais menos o desconto | Validação da API + `trg_item_venda_ai` |
| RN03 | Produto físico não fica com estoque negativo; bloqueio com mensagem clara | `trg_mov_estoque_bi` |
| RN04 | Confirmação da venda e baixa do estoque na mesma transação | `VendaService.registrar` com transação Spring e bloqueio dos produtos no MySQL |
| RN05 | Só usuários autorizados alteram cadastros sensíveis e veem dados gerenciais | Spring Security (perfis); permissões do banco para a conta da aplicação |
| RN06 | Registros referenciados por vendas não são excluídos; são inativados | `trg_produto_bd`, `trg_cliente_bd`, coluna `ativo` |
| RN07 | Alertas e recomendações são recalculados quando os dados mudam | `DadosAlteradosEvent` → `MotorDeAlertas`; `trg_produto_au_reposicao` |
| RN08 | Senhas com hash seguro; dados pessoais conforme a LGPD | BCrypt; `CriptoConverter`; `vw_cliente_mascarado` |
| RN09 | Somente PIX, dinheiro, cartão de débito ou crédito são aceitos em novas vendas; fiado é histórico | `VendaService.validarCliente` |
| RN10 | Desconto não supera subtotal nem limite percentual do operador | `VendaService` |
| RN11 | Item ativo, quantidade positiva e sem duplicidade; cliente vinculado deve estar ativo | `VendaDTO`, `VendaService` |
| RN12 | Cancelamento exclusivo do administrador; devolução do estoque físico e bloqueio de cancelamento repetido | `SecurityConfig`, `VendaService.cancelar` |
| RN13 | Operador só consulta alertas de reposição e ruptura; administrador acessa todos e configura parâmetros | `AlertaRepository`, `AlertaController` |


## 6. Histórias de usuário

Cada história vincula requisitos, regras e critérios de aceitação verificáveis. Os critérios não representam testes já executados.


### US01 – Entrar no sistema

**Como** usuário, **quero** entrar com e-mail e senha **para** acessar funções do meu perfil.

**Rastreabilidade:** RF01; RN05, RN08.

- Credenciais válidas e usuário ativo permitem acesso.
- Credenciais inválidas retornam mensagem “E-mail ou senha incorretos.”
- Operador não acessa painel, despesas, fornecedores, relatórios ou usuários.

### US02 – Gerenciar produtos e serviços

**Como** administrador, **quero** cadastrar, editar e inativar itens **para** manter o catálogo correto.

**Rastreabilidade:** RF02; RN01, RN05, RN06.

- Código único, descrição, categoria e preço válido são exigidos.
- Produtos ativos aparecem no catálogo; inativação preserva histórico.
- Serviços não movimentam estoque; produtos físicos têm saldo e mínimo.

### US03 – Gerenciar categorias

**Como** administrador, **quero** manter categorias **para** organizar os produtos.

**Rastreabilidade:** RF03; RN05.

- Categoria válida pode ser cadastrada e editada.
- Operador não pode criar ou alterar categorias.

### US04 – Movimentar estoque

**Como** administrador, **quero** registrar entradas e saídas **para** manter saldo e histórico confiáveis.

**Rastreabilidade:** RF06; RN03, RN07.

- Entrada válida aumenta saldo e saída válida reduz saldo.
- Saída superior ao saldo é rejeitada.
- Movimentação de serviço é rejeitada.

### US05 – Registrar venda

**Como** operador, **quero** registrar itens e pagamento **para** atualizar estoque e faturamento.

**Rastreabilidade:** RF07; RN02–RN04, RN09–RN11.

- CA05.1: venda exige ao menos um item ativo, com quantidade positiva e sem duplicidade.
- CA05.2: total = soma dos subtotais menos desconto; preço vem do banco.
- CA05.3: estoque insuficiente rejeita a venda sem gravar venda, itens ou saída.
- CA05.4: confirmação diminui o estoque físico na quantidade vendida; serviços não baixam estoque.
- CA05.5: desconto excessivo e novas vendas a fiado são rejeitados.

### US06 – Gerenciar clientes

**Como** operador, **quero** cadastrar e consultar clientes **para** identificar compradores e acompanhar histórico.

**Rastreabilidade:** RF04; RN06, RN08.

- Nome válido é exigido; CPF informado deve ser válido.
- CPF é cifrado no banco e mascarado na resposta.
- Operador recebe telefone e e-mail mascarados; inativação é exclusiva do administrador.

### US07 – Gerenciar fornecedores

**Como** administrador, **quero** manter fornecedores **para** organizar os contatos comerciais.

**Rastreabilidade:** RF05; RN05.

- Administrador consulta e mantém os cadastros.
- Operador não acessa o módulo.

### US08 – Registrar despesas

**Como** administrador, **quero** lançar despesas **para** acompanhar gastos.

**Rastreabilidade:** RF08; RN05, RN07.

- Categoria, valor, data e descrição válidos permitem o lançamento.
- Despesas são consultadas por mês; mudanças geram recálculo de alertas.

### US09 – Consultar painel

**Como** administrador, **quero** visualizar indicadores por período **para** acompanhar desempenho.

**Rastreabilidade:** RF09; RN05.

- Painel apresenta faturamento, despesas, produtos mais vendidos e estoque baixo.
- Operador não acessa o painel.

### US10 – Consultar alertas

**Como** usuário, **quero** consultar recomendações justificadas **para** identificar ações prioritárias.

**Rastreabilidade:** RF10; RN07, RN13.

- Cada recomendação apresenta dados, regra e resultado.
- Operador visualiza apenas reposição e ruptura; administrador visualiza os demais tipos.
- Alertas visíveis podem ser marcados como vistos ou resolvidos.

### US11 – Consultar relatórios

**Como** administrador, **quero** filtrar relatórios **para** analisar resultados.

**Rastreabilidade:** RF11; RN05.

- Consultas por período incluem vendas, curva ABC, despesas e resultado.
- Operador não acessa relatórios gerenciais.

### US12 – Gerenciar usuários

**Como** administrador, **quero** cadastrar e administrar contas **para** controlar acesso.

**Rastreabilidade:** RF12; RN05, RN08.

- Administrador cria contas e define perfil, redefine senha e altera situação.
- Operador não acessa a gestão de usuários.

### US13 – Cancelar venda

**Como** administrador, **quero** cancelar uma venda registrada **para** corrigir operação e recompor estoque.

**Rastreabilidade:** RF13; RN12.

- CA13.1: cancelamento válido devolve as quantidades físicas e registra situação cancelada.
- CA13.2: operador não cancela; repetição do cancelamento é rejeitada.

### US14 – Configurar regras

**Como** administrador, **quero** ajustar parâmetros **para** adequar recomendações à operação.

**Rastreabilidade:** RF14; RN10, RN13.

- Parâmetros válidos são persistidos e disparam recálculo.
- Limite ABC B deve ser maior que A; valores inválidos são rejeitados.

## 7. Rastreabilidade e referências internas

- [Design](../design.md): arquitetura e modelagem do fluxo de venda.
- [Testes](../testes.md): validação dos critérios de aceitação.
- [Implantação](../implantacao.md): ambiente de demonstração.
- Código: `backend/src/main/java/br/senai/fatesg/comercioagil/` e `database/init/`.
