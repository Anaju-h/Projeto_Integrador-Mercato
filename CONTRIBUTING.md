# Como contribuir

## Fluxo de trabalho

1. Pegue uma **issue** (atribua a você e mova para "em andamento" comentando na issue).
2. Crie a branch a partir de `develop`: `feature/<numero-da-issue>-<descricao-curta>`
   Ex.: `feature/12-registrar-venda`, `docs/30-dicionario-de-dados`, `fix/45-estoque-negativo`.
3. Faça commits pequenos (padrão abaixo).
4. Abra um **Pull Request para `develop`**, com `Closes #<numero>` na descrição, e peça revisão de 1 colega.
5. Antes de cada marco (ponto de controle e entrega), `develop` é mesclada na `main`.

> `main` = versão estável que será entregue e apresentada. Ninguém faz commit direto nela.

## Commits (Conventional Commits)

```
feat(vendas): registra venda com baixa de estoque na mesma transação
fix(estoque): bloqueia saída maior que o estoque atual
docs(banco): adiciona dicionário de dados
test(inteligencia): cobre regra de reposição
refactor(produtos): usa MapStruct no mapeamento
```

Tipos: `feat`, `fix`, `docs`, `test`, `refactor`, `style`, `chore`, `build`.
Escopos: `auth`, `produtos`, `categorias`, `clientes`, `fornecedores`, `estoque`, `vendas`, `despesas`, `painel`, `alertas`, `relatorios`, `usuarios`, `banco`, `front`, `infra`, `docs`.

## Padrões de código

**Backend (Java)**
- Um pacote por módulo. Siga o **módulo modelo `categoria/`**: Entidade, DTO (`record`), Mapper (MapStruct), Repository, Service e Controller.
- Regra de negócio fica no **Service**, nunca no Controller. Violação de regra lança `RegraNegocioException` com mensagem em português claro.
- Nada de `DELETE` em registros com histórico: use **inativação**.
- Mudou venda, estoque, produto ou despesa? Publique `DadosAlteradosEvent`, que dispara o recálculo dos alertas.

**Banco (SQL)**
- `snake_case`, tabelas no singular, prefixos `vw_`, `fn_`, `sp_`, `trg_`.
- Mensagens de regra com `SIGNAL SQLSTATE '45000'`: a API repassa o texto ao usuário.
- Toda alteração de estrutura entra num script em `database/init/`.

**Frontend (React + Tailwind)**
- JavaScript (sem TypeScript), componentes em `PascalCase.jsx`.
- Use as cores e fontes do `tailwind.config.js` (`marinho`, `petroleo`, `mel`…). O **amarelo (`mel`) é só para alertas inteligentes**.
- O token fica no cookie `HttpOnly`: **nunca** use `localStorage` ou `sessionStorage`.
- Nada de CDN: toda biblioteca e fonte é instalada no projeto.
- Telas de referência: `docs/identidade-visual/telas/`.

## Definição de pronto

- [ ] Atende os critérios de aceitação da issue
- [ ] Testado (teste automatizado ou registro em `docs/documentacao-tecnica/testes.md`)
- [ ] Sem erros no console do navegador e no log da API
- [ ] Documentação atualizada, se aplicável
- [ ] PR revisado por um colega
