# Frontend – Mercato

React 18 (JavaScript) · Vite · Tailwind CSS · React Router · lucide-react · Yarn.

```bash
yarn          # instala dependências
yarn dev      # http://localhost:5173 (o /api é repassado para localhost:8080)
yarn build    # gera dist/ para o NGINX
```

## Estrutura

```
src/
├── pages/          uma página por rota (protótipos em docs/identidade-visual/telas)
├── components/
│   ├── layout/     AppLayout, Sidebar (menu por perfil), Topbar
│   └── ui/         Logo e componentes reutilizáveis
├── contexts/       AuthContext (usuário; login desligado por enquanto) e AvisoContext (avisos no canto)
├── hooks.js        useApi (GET com carregando/erro/recarregar) e useContagem
├── services/       api.js (fetch com cookie; nunca usa localStorage)
├── styles/         index.css (Tailwind, fontes locais, classes .btn, .card, .campo…)
└── utils/          formatadores (moeda, data, máscaras LGPD)
```

## Regras

- **Sem CDN:** fontes em `public/fonts`, bibliotecas via Yarn.
- **Cores:** use os tokens do `tailwind.config.js` (`garrafa`, `cobre`, `vinho`, `mel`, `tinta`, `apoio`, `borda`, `fundo`, `sucesso`, `aviso`, `erro`). O `vinho` é só para detalhes; o amarelo `mel` é **exclusivo** dos alertas inteligentes.
- **Fontes:** Lora nos títulos (`font-titulo`), Inter no restante.
- **Perfis:** rotas de administrador são protegidas em `App.jsx` e escondidas no menu. A API também bloqueia.

## Dados

O front **não tem dados de exemplo**: tudo vem da API. Sem o back-end rodando, as telas mostram
"Não foi possível conectar ao servidor" com o botão **Tentar de novo**.
Rotas e formatos esperados: [`docs/documentacao-tecnica/api-contrato.md`](../docs/documentacao-tecnica/api-contrato.md).

## Login

Desligado por enquanto: o sistema entra direto com um usuário administrador provisório.
Para ligar, troque `AUTENTICACAO_ATIVA` para `true` em `src/contexts/AuthContext.jsx`.
