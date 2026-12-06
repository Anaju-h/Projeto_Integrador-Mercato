<p align="center">
  <img src="docs/identidade-visual/telas/telas-versao-02-mercato/materiais/logo.png" alt="Mercato — empório &amp; mercearia" height="88">
</p>

<p align="center">
  <b>Mercato · sistema de gestão inteligente para empórios e microempresas</b><br>
  Projeto Integrador 2026-2 · Engenharia de Software (4º período) · Faculdade SENAI FATESG
</p>

<p align="center">
  <img alt="Java" src="https://img.shields.io/badge/Java-21-083344">
  <img alt="Spring Boot" src="https://img.shields.io/badge/Spring_Boot-3-0E7490">
  <img alt="React" src="https://img.shields.io/badge/React-18-0E7490">
  <img alt="Tailwind" src="https://img.shields.io/badge/Tailwind-3-0E7490">
  <img alt="MySQL" src="https://img.shields.io/badge/MySQL-8.4-083344">
  <img alt="Status" src="https://img.shields.io/badge/status-conclu%C3%ADdo-1E6B39">
</p>

---

## Sobre o projeto

O **Mercato** é um sistema web de gestão inteligente desenvolvido para empórios e mercearias gourmet, com o objetivo de facilitar a administração de microempresas do comércio varejista.

A solução centraliza o cadastro de produtos e serviços, clientes e fornecedores, o registro de vendas e despesas e o controle de estoque. Busca reduzir o retrabalho, evitar inconsistências nas informações e oferecer uma visão mais clara do desempenho do negócio.

Seu diferencial é a integração de um **painel gerencial** com **alertas inteligentes**, gerados por algoritmos e regras de negócio explícitas. As recomendações apresentam os dados utilizados, a regra aplicada e o resultado obtido, auxiliando o gestor na tomada de decisões.

**Pergunta norteadora:** como desenvolver um aplicativo que facilite o gerenciamento de uma microempresa de forma inteligente?

## Funcionalidades

| Módulo | O que faz |
| --- | --- |
| Autenticação e usuários | Login e logout, gerenciamento de usuários e controle de acesso pelos perfis **Administrador** e **Operador**. Utiliza JWT em cookie `HttpOnly` e senhas protegidas por BCrypt. |
| Produtos e categorias | Cadastro, consulta, edição e inativação de produtos físicos, serviços e categorias. O catálogo utiliza árvores AVL para organizar e buscar produtos por nome, palavra ou código. |
| Clientes | Cadastro e consulta de clientes, atualização de informações e inativação conforme as permissões do perfil. |
| Fornecedores | Gerenciamento dos dados cadastrais dos fornecedores, com acesso restrito ao administrador. |
| Estoque | Registro de entradas e saídas, consulta de quantidades disponíveis e acompanhamento do estoque mínimo. Movimentações que resultem em estoque negativo são bloqueadas. |
| Vendas | Registro de vendas com itens, quantidades, preços e forma de pagamento, cálculo do total e atualização do estoque na mesma transação. Permite consultar vendas e, para administradores, cancelar e exportar registros. |
| Despesas | Registro e consulta de despesas por categoria, valor, data e descrição, permitindo acompanhar os gastos do estabelecimento. |
| Painel gerencial | Indicadores de faturamento, quantidade de vendas, ticket médio, despesas, produtos mais vendidos e itens com estoque baixo, além de gráfico de evolução das vendas. |
| Alertas inteligentes | Geração de recomendações de reposição, risco de ruptura, classificação ABC e despesas fora do padrão, com justificativas baseadas nos dados do sistema. |
| Relatórios | Consultas de vendas, curva ABC, despesas e resultado financeiro, com filtro de período, exportação CSV e impressão. |

### Funcionalidades inteligentes

| Regra | Funcionamento |
| --- | --- |
| Reposição de estoque | Identifica produtos físicos cujo estoque atual atingiu ou ficou abaixo do mínimo e sugere uma quantidade de reposição considerando o consumo médio e os dias de cobertura. |
| Risco de ruptura | Utiliza a média móvel das vendas para estimar quantos dias o estoque disponível poderá atender à demanda e sinaliza risco de falta. |
| Curva ABC | Ordena os produtos pelo valor vendido, calcula sua participação percentual e acumulada no faturamento e os classifica em A, B ou C, destacando os itens prioritários. |
| Despesas fora do padrão | Compara os gastos do mês por categoria com a média histórica e sinaliza aqueles que ultrapassam o limite percentual configurado. |

Os alertas são recalculados na inicialização da aplicação, após alterações relevantes nos dados e diariamente, conforme o agendamento do backend.

## Tecnologias

| Camada | Stack |
| --- | --- |
| **Frontend** | React 18 · JavaScript · Vite 5 · Tailwind CSS 3 · React Router · Yarn |
| **Backend** | Java 21 · Spring Boot 3.4.1 · Spring Security + JWT · Spring Data JPA (Hibernate) · MapStruct · Bean Validation · Maven |
| **Banco de dados** | MySQL 8.4 · views, functions, stored procedures e triggers versionadas em [`database/`](database/) |
| **Infraestrutura** | Docker · Docker Compose · NGINX como proxy reverso, mantendo a interface e a API na mesma origem |

A arquitetura separa a interface web, a API REST e o banco de dados em três serviços conteinerizados. O projeto adota diretrizes de segurança e infraestrutura referenciadas nos padrões técnicos da FIEG (**DS-059**, **FO-307** e **FO-358**), incluindo o uso de cookies `HttpOnly` para autenticação, proteção de dados pessoais e procedimentos de backup.

Mais detalhes em [Design de Software](docs/documentacao-tecnica/design.md).

## Estrutura do repositório

```text
Projeto_Integrador-Mercato/
├── backend/                     # API REST em Spring Boot
│   └── src/main/java/br/senai/fatesg/comercioagil/
│       ├── comum/               # Exceções, criptografia e eventos
│       ├── seguranca/           # Autenticação e controle de acesso
│       ├── usuario/             # Usuários e perfis de acesso
│       ├── categoria/           # Categorias de produtos
│       ├── produto/             # Produtos, serviços e catálogo
│       ├── cliente/             # Clientes
│       ├── fornecedor/          # Fornecedores
│       ├── estoque/             # Movimentações de estoque
│       ├── venda/               # Registro e consulta de vendas
│       ├── despesa/             # Despesas e suas categorias
│       ├── painel/              # Indicadores gerenciais
│       ├── relatorio/           # Consultas gerenciais
│       ├── alerta/              # Gerenciamento dos alertas
│       ├── inteligencia/        # Algoritmos e regras inteligentes
│       └── estrutura/           # Árvore AVL
├── frontend/                    # Interface web em React
│   └── src/                     # Páginas, componentes, contextos e serviços
├── database/
│   ├── init/                    # Scripts de inicialização do MySQL
│   └── backup/                  # Backup, restauração e exportação
├── docs/
│   ├── documentacao-tecnica/
│   │   ├── requisitos.md
│   │   ├── design.md
│   │   ├── testes.md
│   │   ├── implantacao.md
│   │   ├── api-contrato.md
│   │   └── uml/                 # Diagramas UML
│   ├── pdf/                     # Relatórios finais por disciplina
│   ├── identidade-visual/       # Marca e protótipos das telas
│   └── referencias/             # Enunciado e materiais de referência
├── docker-compose.yml
├── .env.example
└── README.md
```

A estrutura de documentação acima corresponde à organização prevista para a entrega final.

## Como executar

### Pré-requisitos

- Git;
- Docker com Docker Compose (Docker Desktop no Windows).

### 1. Obter o projeto

```bash
git clone https://github.com/Anaju-h/Projeto_Integrador-Mercato.git
cd Projeto_Integrador-Mercato
```

### 2. Configurar as variáveis de ambiente

No Linux, macOS ou Git Bash:

```bash
cp .env.example .env
```

No Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Edite o arquivo `.env` e substitua as senhas e chaves de exemplo. Configure `ADMIN_EMAIL` e `ADMIN_SENHA` com as credenciais do administrador inicial. O operador de demonstração pode ser configurado pelas variáveis `OPERADOR_NOME`, `OPERADOR_EMAIL` e `OPERADOR_SENHA`.

Para gerar as chaves de segurança, em um terminal com OpenSSL instalado:

```bash
openssl rand -base64 48  # JWT_SECRET
openssl rand -base64 32  # CRIPTO_CHAVE
```

### 3. Iniciar a aplicação

```bash
docker compose up --build
```

O Docker Compose inicializa o banco MySQL, executa os scripts SQL na primeira criação do volume, inicia o backend e disponibiliza a interface web.

### 4. Acessar o sistema

Abra [http://localhost](http://localhost) e entre com as credenciais configuradas no `.env`.

Para encerrar os serviços sem excluir os dados armazenados:

```bash
docker compose down
```

Consulte a [documentação de implantação](docs/documentacao-tecnica/implantacao.md) para informações adicionais sobre o ambiente de execução.

## Entregas

### Design de Software — documentação técnica

| Documento | Conteúdo |
| --- | --- |
| [Requisitos](docs/documentacao-tecnica/requisitos.md) | Problema, identificação dos usuários, escopo, histórias de usuário, critérios de aceitação e regras de negócio. |
| [Design](docs/documentacao-tecnica/design.md) | Arquitetura, responsabilidades dos componentes, decisões de design, fluxo funcional e proteção de dados. |
| [Testes](docs/documentacao-tecnica/testes.md) | Cenários de sucesso e de rejeição por regra de negócio, critérios de aceitação e resultados. |
| [Implantação](docs/documentacao-tecnica/implantacao.md) | Ambiente de execução, diagrama de implantação e instruções de configuração e demonstração. |
| [Diagramas UML](docs/documentacao-tecnica/uml/) | Casos de uso, atividades, sequência, classes e implantação. |
| [Contrato da API](docs/documentacao-tecnica/api-contrato.md) | Especificação dos endpoints e comunicação entre frontend e backend. |

### Relatórios acadêmicos em PDF

Os arquivos finais estão reunidos na pasta [`docs/pdf/`](docs/pdf/):

| Disciplina | Relatório |
| --- | --- |
| Design de Software | [design-de-software.pdf](docs/pdf/design-de-software.pdf) |
| Estrutura de Dados II | [relatorio-estrutura-de-dados.pdf](docs/pdf/relatorio-estrutura-de-dados.pdf) |
| Banco de Dados II | [projeto-banco-de-dados.pdf](docs/pdf/projeto-banco-de-dados.pdf) |
| Teoria da Computação | [teoria-da-computacao.pdf](docs/pdf/teoria-da-computacao.pdf) |

### Materiais complementares

| Documento | Conteúdo |
| --- | --- |
| [Identidade visual](docs/identidade-visual/) | Guia da marca e protótipos das telas. |
| [Enunciado do Projeto Integrador](docs/referencias/PI2026-2_ENG4-T2.pdf) | Documento oficial com os requisitos e critérios de entrega. |

## Organização do trabalho

As tarefas do grupo estão nas [Issues](https://github.com/Anaju-h/Projeto_Integrador-Mercato/issues). Procure a issue fixada **Checklist geral do PI** para acompanhar as entregas. O fluxo de branches e commits está no [guia de contribuição](CONTRIBUTING.md).

## Equipe

- Alice Ferreira do Nascimento
- Ana Júlia Nunes Souza
- Heloisa Rodrigues Mota
- João Gabriel Gonçalves Costa

**Professor líder:** Gustavo Siqueira Vinhal

---

<sub>Projeto acadêmico. Todos os dados usados no sistema são fictícios.</sub>
