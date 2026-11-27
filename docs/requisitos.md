# Requisitos

> Design de Software (Parte I) e Banco de Dados II (requisitos e modelo de negócio).

## 1. Problema, usuários e escopo

**Problema.** A microempresa fictícia do enunciado (*Comércio Ágil*), aqui representada pelo empório **Mercato**, controla vendas, estoque e despesas em planilhas e anotações dispersas. A falta de integração gera retrabalho, inconsistência de saldos, dificuldade para identificar produtos com estoque baixo e pouca visibilidade financeira.

**Segmento escolhido:** comércio varejista, como **empório e mercearia gourmet** (queijos, cafés, azeites, vinhos e mercearia fina). Particularidades do segmento: _[descrever: produtos com validade, venda fracionada por peso, fiado para clientes frequentes, compras de pequenos fornecedores]_.

**Usuários**

| Perfil | Quem é | O que faz |
| --- | --- | --- |
| Administrador | Dono(a) ou gerente | Tudo: cadastros sensíveis, preços, despesas, painel gerencial, relatórios, usuários |
| Operador | Funcionário(a) do caixa | Registra vendas, consulta produtos e estoque, cadastra clientes |

**Escopo**
- Dentro: autenticação e perfis; cadastros (produtos/serviços, categorias, clientes, fornecedores); estoque; vendas; despesas; painel; alertas inteligentes; relatórios.
- Fora: emissão fiscal (NF-e), integração bancária/pagamentos, multiempresa, app mobile nativo.

## 2. Modelo de negócio

_[Descrever o fluxo do negócio: compra de fornecedores → entrada no estoque → venda ao cliente → baixa do estoque → despesas → análise no painel.]_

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

## 4. Requisitos não funcionais

| ID | Requisito |
| --- | --- |
| RNF01 | Senhas armazenadas com hash seguro (BCrypt) |
| RNF02 | Dados pessoais tratados conforme a LGPD (mascaramento/criptografia) |
| RNF03 | Autenticação por JWT em cookie HttpOnly (sem localStorage) |
| RNF04 | Persistência em banco relacional com integridade referencial e transações ACID |
| RNF05 | Front e back conteinerizados, atrás de proxy reverso NGINX, sem CDN |
| RNF06 | Interface em português, responsiva, com mensagens de erro claras |
| RNF07 | Mitigação dos riscos do OWASP Top 10; páginas de erro genéricas |
| RNF08 | Backup diário criptografado com retenção de 15 dias |

## 5. Regras de negócio

| ID | Regra | Onde é garantida |
| --- | --- | --- |
| RN01 | Produto tem identificador único, descrição, preço não negativo e categoria | `produto` (UNIQUE, CHECK, FK) + validação da API |
| RN02 | Venda tem ao menos um item; total = soma dos subtotais menos o desconto | Validação da API + `trg_item_venda_ai` |
| RN03 | Produto físico não fica com estoque negativo; bloqueio com mensagem clara | `trg_mov_estoque_bi` |
| RN04 | Confirmação da venda e baixa do estoque na mesma transação | `VendaService.registrar` com transação Spring e bloqueio dos produtos no MySQL |
| RN05 | Só usuários autorizados alteram cadastros sensíveis e veem dados gerenciais | Spring Security (perfis) + permissões do banco |
| RN06 | Registros referenciados por vendas não são excluídos; são inativados | `trg_produto_bd`, `trg_cliente_bd`, coluna `ativo` |
| RN07 | Alertas e recomendações são recalculados quando os dados mudam | `DadosAlteradosEvent` → `MotorDeAlertas`; `trg_produto_au_reposicao` |
| RN08 | Senhas com hash seguro; dados pessoais conforme a LGPD | BCrypt; `CriptoConverter`; `vw_cliente_mascarado` |

## 6. Histórias de usuário

> Formato: **Como** <perfil>, **quero** <ação> **para** <benefício>. Cada história tem critérios de aceitação verificáveis.

### US01 – Entrar no sistema
**Como** usuário, **quero** entrar com e-mail e senha **para** acessar as funções do meu perfil.
- [ ] Com credenciais válidas, entra e vê o menu do seu perfil.
- [ ] Com credenciais inválidas, vê "E-mail ou senha incorretos." (sem indicar qual dos dois está errado).
- [ ] O Operador não vê Painel, Despesas, Fornecedores, Relatórios nem Usuários.

### US05 – Registrar venda
**Como** operador, **quero** registrar uma venda com seus itens **para** que o estoque e o faturamento fiquem corretos.
- [ ] A venda só é confirmada com pelo menos um item.
- [ ] O total exibido e gravado é a soma dos subtotais menos o desconto.
- [ ] Se algum item não tiver estoque suficiente, nada é gravado e aparece "Estoque insuficiente de <produto>: pedido X, disponível Y."
- [ ] Após confirmar, o estoque de cada produto físico diminui na quantidade vendida.

_[Completar as demais histórias: US02 produtos, US03 categorias, US04 estoque, US06 clientes, US07 fornecedores, US08 despesas, US09 painel, US10 alertas, US11 relatórios, US12 usuários.]_
