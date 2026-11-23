# Frontend – Comércio Ágil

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
├── contexts/       AuthContext (sessão via /auth/me)
├── services/       api.js (fetch com cookie; nunca usa localStorage)
├── styles/         index.css (Tailwind, fontes locais, classes .btn, .card, .campo…)
└── utils/          formatadores (moeda, data, máscaras LGPD)
```

## Regras

- **Sem CDN:** fontes em `public/fonts`, bibliotecas via Yarn.
- **Cores:** use os tokens do `tailwind.config.js` (`marinho`, `petroleo`, `mel`, `apoio`, `borda`, `fundo`, `erro`, `sucesso`). O amarelo `mel` é **exclusivo** dos alertas inteligentes.
- **Perfis:** rotas de administrador são protegidas em `App.jsx` e escondidas no menu. A API também bloqueia.
