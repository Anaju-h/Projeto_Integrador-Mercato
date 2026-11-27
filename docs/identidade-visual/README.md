# Identidade visual · Mercato

Sistema de gestão do **Mercato**, empório & mercearia gourmet. Uma interface leve, para uso o dia todo, com cara de empório: verde-garrafa, cobre e um toque de vinho.

![Logo do Mercato](logo.png)

## Marca

- **Selo:** círculo verde-garrafa com o "M" em Lora, um aro em cobre e um ponto mel. Foi desenhado para ficar legível em tamanhos pequenos (menu e aba do navegador).
- **Arquivos:**
  - `logo.png`: selo + nome + descritor
  - `simbolo.svg`: só o selo
  - `icone-app.svg`: ícone e favicon
  - `capa-logo.png`: capa para slides e documentos
- **No código:** `frontend/src/components/ui/Logo.jsx` (`<Logo />` e `<Selo />`). Em fundo escuro, use `claro`: o selo fica creme e o "M" verde.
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

## Materiais anteriores

O guia em PDF (`guia-identidade-visual.pdf`) e o protótipo das telas (`telas/`) são da primeira versão da identidade (nome e paleta antigos). Eles ficam como histórico do processo de design.
