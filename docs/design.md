# Design de Software

> Design de Software (Parte II). Os diagramas ficam em [`uml/`](uml).

## 1. Arquitetura

Aplicação em **duas camadas conteinerizadas** (padrão DS-059), atrás de um **proxy reverso NGINX** que serve o front e encaminha `/api` ao back-end, deixando tudo na mesma origem.

```
Navegador ──HTTPS──▶ NGINX (container frontend)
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

## 2. Decisões de design

| Decisão | Motivo |
| --- | --- |
| Spring Boot em vez de Quarkus (DS-059) | Equipe já conhece; mais material de estudo; mesma arquitetura em camadas e Hibernate |
| MySQL em vez de SQL Server (DS-059) | Gratuito, leve no Docker, suporta views, procedures, functions, triggers e transações ACID |
| Venda + baixa de estoque em uma **transação MySQL** | A API bloqueia os produtos, valida saldo e desconto e usa as triggers para gravar total e saldo. A procedure SQL permanece disponível para a demonstração da disciplina. |
| Regras de estoque em **triggers** | A regra vale para qualquer caminho de escrita, não só para a API |
| JWT em **cookie HttpOnly + SameSite=Strict** | Exigência DS-059 (sem localStorage); protege contra roubo de token por XSS |
| Regras inteligentes como **classes Java puras** (`inteligencia/`) | Testáveis sem banco; cada uma devolve a justificativa (entrada, regra e resultado) |
| Recálculo por **evento** (`DadosAlteradosEvent`) | Alertas atualizados sempre que vendas, estoque, produtos ou despesas mudam (RN07) |
| **Árvore AVL** própria para o catálogo | Exigência de ED II; busca por prefixo O(log n + k) na tela de venda |
| Inativação em vez de exclusão | Preserva o histórico de vendas (RN06) |
| React em JavaScript + Tailwind, **sem CDN** | DS-059/FO-358; tokens da identidade visual centralizados no `tailwind.config.js` |

## 3. Modelagem UML

| Diagrama | Arquivo | Observação |
| --- | --- | --- |
| Casos de uso | `uml/casos-de-uso.*` | Atores: Administrador, Operador |
| Atividades | `uml/atividades-venda.*` | Fluxo principal: registrar venda |
| Sequência | `uml/sequencia-venda.*` | Front → API → transação MySQL → triggers |
| Classes | `uml/classes.*` | Entidades e serviços principais |
| Implantação | `uml/implantacao.*` | Containers NGINX, Spring Boot e MySQL |

> O enunciado cita "fluxo de solicitação de descarte" (texto do PI anterior). Adotamos como fluxo principal o **registro de venda**. _[Confirmar com o professor.]_

## 4. Fluxo funcional (demonstração)

_[Passo a passo com prints: login → cadastro de produto → entrada de estoque → nova venda → painel atualizado → alerta de reposição com justificativa.]_

## 5. Proteção de dados e privacidade (LGPD)

| Dado pessoal | Finalidade | Onde fica | Quem acessa | Proteção |
| --- | --- | --- | --- | --- |
| Nome do cliente | Identificar o cliente no cadastro e vincular suas vendas | `cliente.nome` | Administrador e Operador | Acesso autenticado |
| CPF do cliente (opcional) | Identificação complementar no cadastro | `cliente.cpf_cifrado` | Administrador e Operador recebem apenas o CPF mascarado pela API | Criptografia **AES-256-GCM** no armazenamento (`CriptoConverter`) |
| Telefone e e-mail do cliente | Contato, com consentimento | `cliente` | Admin; Operador vê mascarado | `vw_cliente_mascarado`, campo `consentimento` |
| E-mail e senha do usuário | Autenticação | `usuario` | Ninguém vê a senha | Senha com **BCrypt** |

**Base legal (Lei 13.709/2018):** execução de contrato (art. 7º, V) para dados de venda; consentimento (art. 7º, I) para contato. _[Completar: retenção, direitos do titular, backup criptografado.]_
