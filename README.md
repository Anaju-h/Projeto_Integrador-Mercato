<p align="center">
  <img src="docs/identidade-visual/logo.png" alt="Mercato — empório &amp; mercearia" height="88">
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
  <img alt="Status" src="https://img.shields.io/badge/status-em_desenvolvimento-FACC15">
</p>

---

## Sobre o projeto

O enunciado do PI descreve a Comércio Ágil, uma microempresa fictícia que controla vendas, estoque e despesas em planilhas e anotações soltas. Isso gera retrabalho, saldos inconsistentes e pouca visão do desempenho do negócio. O grupo escolheu o segmento de **empório e mercearia gourmet** e batizou o sistema de **Mercato** (troca de nome autorizada pelo professor).

O sistema centraliza cadastros, vendas, estoque e despesas e oferece um **painel gerencial** com **alertas inteligentes**: recomendações geradas por regras explícitas, e cada uma mostra os **dados de entrada, a regra aplicada e o resultado**.

**Pergunta norteadora:** como desenvolver um aplicativo que facilite o gerenciamento de uma microempresa de forma inteligente?

## Funcionalidades

| Módulo | O que faz |
| --- | --- |
| Autenticação | Login com perfis **Administrador** e **Operador**; JWT em cookie `HttpOnly`; senhas com BCrypt |
| Cadastros | Produtos/serviços, categorias, clientes e fornecedores, com validação e **inativação** (nunca exclusão com histórico) |
| Estoque | Entradas e saídas, estoque atual e mínimo; **estoque nunca negativo** |
| Vendas | Itens, quantidades, preços, total e data; **venda e baixa de estoque na mesma transação** |
| Despesas | Categoria, valor, data e descrição |
| Painel | Faturamento por período, despesas, mais vendidos e itens abaixo do mínimo |
| Inteligência | Reposição, risco de ruptura (média móvel), curva ABC e despesas fora do padrão, recalculados quando os dados mudam |
| Relatórios | Consultas com filtros e relatórios SQL gerenciais |

## Tecnologias

| Camada | Stack |
| --- | --- |
| **Frontend** | React 18 em **JavaScript** · Vite · Tailwind CSS · React Router · Yarn · fontes e bibliotecas locais (sem CDN) |
| **Backend** | Java 21 · Spring Boot 3 · Spring Security + JWT · Spring Data JPA (Hibernate) · MapStruct · Bean Validation · Maven |
| **Banco** | MySQL 8.4, com views, functions, procedures e triggers versionadas em [`database/`](database) |
| **Infra** | Docker + Docker Compose, NGINX como proxy reverso (front e API na mesma origem) |

A arquitetura em duas camadas conteinerizadas, o JWT fora do `localStorage`, a ausência de CDN, a compatibilidade com NGINX, o mascaramento de dados pessoais e a política de backup seguem os padrões técnicos da FIEG (**DS-059**, **FO-307** e **FO-358**). As versões das tecnologias foram atualizadas. Detalhes em [`docs/design.md`](docs/design.md).

## Estrutura do repositório

```
├── backend/                 API REST (Spring Boot), organizada por módulo
│   └── src/main/java/br/senai/fatesg/comercioagil/
│       ├── comum/           exceções, criptografia (LGPD), eventos
│       ├── seguranca/       login, JWT em cookie, perfis
│       ├── categoria/       ← módulo modelo: copie para os demais
│       ├── produto/ cliente/ fornecedor/ estoque/ venda/ despesa/
│       ├── painel/ relatorio/ alerta/
│       ├── inteligencia/    regras: reposição, ruptura, ABC, despesas
│       └── estrutura/       árvore AVL (Estrutura de Dados II)
├── frontend/                React + Vite + Tailwind
│   └── src/ (pages, components, contexts, services, styles)
├── database/
│   ├── init/                01_schema … 07_seed (rodam ao subir o container)
│   └── backup/              backup criptografado, restauração e exportação
├── docs/                    requisitos, design, testes, implantação, banco,
│   ├── uml/                 relatórios, UML, PDFs, identidade visual
│   ├── pdf/
│   ├── identidade-visual/
│   └── referencias/
├── docker-compose.yml
└── .env.example
```

## Como executar

**Pré-requisitos:** Docker e Docker Compose. Para desenvolver sem Docker: JDK 21, Maven 3.9+, Node 20 LTS, Yarn 1.22+ e MySQL 8.

```bash
git clone https://github.com/Anaju-h/Projeto_Integrador-Comercio_Agil.git
cd Projeto_Integrador-Comercio_Agil
cp .env.example .env            # troque as senhas e chaves
docker compose up --build       # acesse http://localhost
```

**Desenvolvimento** (um terminal para cada):

```bash
docker compose up db                        # só o banco (porta 3306)
cd backend  && mvn spring-boot:run          # API em http://localhost:8080/api
cd frontend && yarn && yarn dev             # interface em http://localhost:5173
```

No primeiro start, a API cria o administrador definido em `ADMIN_EMAIL` / `ADMIN_SENHA` no `.env`. Para recriar o banco do zero: `docker compose down -v`.

## Documentação

| Documento | Conteúdo | Disciplina |
| --- | --- | --- |
| [Requisitos](docs/requisitos.md) | Problema, usuários, escopo, histórias de usuário, critérios de aceitação, regras de negócio | Design de Software · Banco de Dados II |
| [Design](docs/design.md) | Arquitetura, decisões de design, UML, LGPD | Design de Software |
| [Testes](docs/testes.md) | Cenário de sucesso e de rejeição por regra de negócio | Design de Software |
| [Implantação](docs/implantacao.md) | Diagrama de implantação e instruções | Design de Software |
| [Banco de dados](docs/banco-de-dados.md) | DER, dicionário de dados, SGBD, ACID, usuários, backup (RTO/RPO) | Banco de Dados II |
| [Estrutura de dados](docs/estrutura-de-dados.md) | Relatório técnico da árvore AVL | Estrutura de Dados II |
| [Teoria da Computação](docs/teoria-da-computacao.md) | Lógica nos requisitos e criptografia | Teoria da Computação |
| [Identidade visual](docs/identidade-visual) | Guia da marca e protótipo das telas | — |
| [Enunciado do PI](docs/referencias/PI2026-2_ENG4-T2.pdf) | Documento oficial do projeto | — |

## Organização do trabalho

As tarefas estão nas **[Issues](../../issues)**, com labels por disciplina e milestones por prazo. A issue fixada **"Checklist geral do PI"** reúne tudo. O fluxo de branches e commits está em [CONTRIBUTING.md](CONTRIBUTING.md).

| Marco | Data |
| --- | --- |
| Início | 23/11/2026 |
| Ponto de controle | 02/12/2026 |
| **Entrega dos artefatos** | **05/12/2026, até 23h59** |
| Apresentação | 07/12/2026 |

## Equipe

| Integrante | GitHub | Responsabilidades |
| --- | --- | --- |
| Ana Júlia Nunes Souza | [@Anaju-h](https://github.com/Anaju-h) | _a definir_ |
| _a definir_ | | |
| _a definir_ | | |

**Professor líder:** Gustavo Siqueira Vinhal

---

<sub>Projeto acadêmico. Todos os dados usados no sistema são fictícios.</sub>
