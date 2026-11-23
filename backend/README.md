# Backend – API Comércio Ágil

Java 21 · Spring Boot 3 · Spring Security (JWT em cookie) · JPA/Hibernate · MapStruct · Maven.

```bash
mvn spring-boot:run      # http://localhost:8080/api (precisa do banco: docker compose up db)
mvn test                 # testes da árvore AVL e das regras inteligentes
```

## Pacotes

| Pacote | Conteúdo | Situação |
| --- | --- | --- |
| `comum` | Exceções e tratador global, `CriptoConverter` (LGPD), `DadosAlteradosEvent` | pronto |
| `seguranca` | Login/logout/me, JWT em cookie HttpOnly, perfis, criação do admin inicial | pronto |
| `usuario` | Entidades `Usuario` e `Perfil` | parcial |
| `categoria` | **Módulo modelo** completo (CRUD com inativação) | pronto |
| `estrutura` | `ArvoreAVL` (Estrutura de Dados II) | pronto |
| `inteligencia` | Regras: reposição, ruptura, despesa fora do padrão e ABC; `MotorDeAlertas` | regras prontas, motor a fazer |
| `produto`, `cliente`, `fornecedor`, `estoque`, `venda`, `despesa`, `painel`, `relatorio`, `alerta` | Ver `package-info.java` de cada um | a fazer |

## Endpoints (base `/api`)

| Método | Rota | Perfil |
| --- | --- | --- |
| POST | `/auth/login`, `/auth/logout` | público |
| GET | `/auth/me` | autenticado |
| GET / POST / PUT / PATCH | `/categorias`, `/categorias/{id}`, `/categorias/{id}/inativar` | leitura: todos · escrita: admin |
| … | demais módulos | ver issues |

Erros de regra de negócio retornam **422** com `{ "mensagem": "..." }`, incluindo as mensagens das triggers do banco (`SQLSTATE 45000`).
