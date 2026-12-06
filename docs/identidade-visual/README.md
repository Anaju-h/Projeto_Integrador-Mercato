# Identidade visual · Mercato

Sistema de gestão do **Mercato**, empório & mercearia gourmet. Uma interface leve, para uso o dia todo, com cara de empório: verde-garrafa, cobre e um toque de vinho.

![Logo do Mercato](telas/telas-versao-02-mercato/materiais/logo.png)

## Marca

- **Selo:** o favo de mel (três hexágonos) dentro de um selo redondo com aro em cobre.
  - **Versão escura** (usada nas telas): selo verde-garrafa com o favo em creme, rosé e mel.
  - **Versão clara** (usada no ícone da aba e em fundos escuros, como o login): selo branco com o favo em verde-garrafa, vinho e mel.
- **Arquivos** (em `telas/telas-versao-02-mercato/materiais/`):
  - `logo.png`: selo + nome + descritor
  - `simbolo.svg`: selo escuro
  - `icone-app.svg`: selo claro, usado no favicon
  - `capa-logo.png`: capa para slides e documentos
- **No código:** `frontend/src/components/ui/Logo.jsx` (`<Logo />` e `<Selo />`; `claro` usa a versão clara).
- **Descritor:** "EMPÓRIO & MERCEARIA", em caixa alta e com espaçamento entre letras.

## Cores

| Cor | Hex | Uso |
| --- | --- | --- |
| Verde-garrafa | `#1F3D36` | Base: menu ativo, botões principais, selo |
| Cobre | `#9C5F2C` | Ações de destaque (Nova venda, Novo cadastro), foco dos campos |
| Vinho | `#4A1823` | **Só detalhes:** rótulos pequenos, links, avatar |
| Mel | `#D9A632` | **Somente** alertas e recomendações inteligentes |
| Tinta | `#1C2B27` | Textos e títulos |
| Apoio | `#586761` | Texto secundário |
| Fundo | `#F8F6F1` | Fundo das telas (creme claro) |
| Borda | `#E6E2D8` | Linhas e contornos |

Cores de estado: sucesso `#1E6B39` · aviso `#8F4A00` · erro `#A32A1C`.
Os tokens completos estão em `frontend/tailwind.config.js`.

## Tipografia

- **Lora** (serifada): títulos e nome da marca.
- **Inter**: textos, números e tabelas.

As duas fontes ficam em `frontend/public/fonts`, sem depender de CDN.

## Versões das telas e materiais

A pasta `telas/` reúne as duas versões da identidade visual do projeto:

- **`telas/telas-versao-01-prototipo/`:** protótipo da primeira versão, feito antes do sistema, com o nome e a paleta anteriores ao Mercato. Inclui as capturas, o `prototipo-telas.pdf` e o primeiro guia de identidade (`materiais/guia-identidade-visual.pdf`).
- **`telas/telas-versao-02-mercato/`:** identidade visual e capturas atuais do **Mercato**, organizadas por perfil (`perfil-adm/` e `perfil-operador/`), materiais da marca (`materiais/`) e o novo `prototipo-telas.pdf`.
