# Relatório técnico de Estrutura de Dados II

Faculdade SENAI FATESG · Engenharia de Software · 4º período<br>
Projeto Integrador 2026-2 · Mercato — Empório & Mercearia<br>
Alice Ferreira do Nascimento · Ana Júlia Nunes Souza · Heloisa Rodrigues Mota · João Gabriel Gonçalves Costa<br>
Goiânia · 2026

## 1. Introdução

O Mercato é um sistema de gestão voltado a um empório e mercearia. Ele reúne o catálogo de produtos e serviços, o estoque e o registro de vendas. Na operação de caixa, o atendente precisa encontrar um item mesmo quando lembra apenas uma palavra do nome ou parte do código. O objetivo deste relatório é explicar como o sistema usa árvores AVL para essa consulta, descrever o caminho dos dados entre o MySQL e a tela e comparar o trabalho da busca indexada com o de uma busca sequencial.

## 2. Desenvolvimento

### 2.1 Estrutura escolhida

Uma AVL é uma árvore binária de busca autobalanceada. Para cada nó, as chaves menores ficam na subárvore esquerda e as maiores, na direita. O fator de balanceamento é a altura da subárvore esquerda menos a altura da direita. Na AVL, ele permanece entre −1 e 1. Após uma inserção ou remoção, a implementação atualiza as alturas e aplica rotações simples ou duplas quando necessário. As rotações preservam a ordem das chaves (Adelson-Velskii; Landis, 1962).

Para n chaves, busca exata, inserção e remoção têm custo O(log n) no pior caso. O percurso em ordem visita os n nós e custa O(n). Uma consulta por intervalo visita os ramos relevantes e custa O(log n + k), em que k é a quantidade de chaves retornadas. Na busca por palavras do Mercato, esse custo se aplica a cada consulta de intervalo. A interseção, a ordenação dos resultados e a consulta ao banco também fazem parte do tempo total da requisição.

### 2.2 Aplicação no Mercato

A classe genérica `ArvoreAVL<K, V>` foi implementada em Java no pacote `estrutura`. No pacote `produto`, `CatalogoProdutos` carrega do MySQL os identificadores, descrições e códigos de produtos ativos e preenche os três índices antes de ordenar ou pesquisar o catálogo.

| Índice AVL | Chave | Uso no sistema |
|---|---|---|
| Por nome | Descrição normalizada e ID | Listagem alfabética em Produtos e estoque. O ID diferencia itens com descrição igual. |
| Por palavra | Palavra da descrição e ID | Busca pelo início de qualquer palavra, como “canastra” em “Queijo Canastra meia-cura”. |
| Por código | Código normalizado | Busca pelo código completo ou pelo início do código. |

A normalização remove acentos e padroniza maiúsculas e minúsculas. Para uma consulta com várias palavras, o catálogo encontra os IDs de cada prefixo e mantém os que aparecem em todos os conjuntos. Em seguida, prioriza as descrições que começam pelo termo completo. A tela Nova venda consome os resultados da API.

Os índices guardam chaves e identificadores. Preço e estoque são consultados no MySQL ao montar a resposta. Um evento emitido ao criar, editar ou inativar um produto invalida o catálogo, e as árvores são reconstruídas na consulta seguinte. O custo adicional é manter três índices em memória, com uma chave por par distinto de palavra e produto no índice de palavras.

### 2.3 Testes e evidências

| Cenário | Resultado |
|---|---|
| Inserção em sequência | O teste com 1.000 entradas confirmou a ordenação e verificou altura de até 15. |
| Intervalo e remoção | Os testes confirmaram o retorno ordenado do intervalo e a ausência da chave removida. |
| Catálogo | Os testes verificaram ordenação, busca sem acentos, busca com várias palavras, busca por código e invalidação do índice. |
| Medição com 100.000 chaves | Com inserções crescentes de 1 a 100.000, a AVL atingiu altura 17. A busca da chave 73.519 visitou 16 nós. |

Para comparar com a busca sequencial, considere uma lista com as mesmas chaves na mesma ordem. Uma varredura desde o início compara 73.519 elementos até encontrar a chave 73.519 e pode comparar 100.000 no pior caso. Os **16 nós visitados na AVL** foram medidos no código. Os **73.519 elementos na lista** foram calculados pela posição da chave no conjunto. A comparação usa a contagem de visitas, sem estimar tempo de execução.

A consulta `cafe`, executada na API do catálogo local em 27/11/2026, retornou os códigos **1001** (Café em grãos 500g) e **1010** (Café expresso). A leitura seguinte de `GET /api/produtos/indice` mostrou **12 produtos ativos**, altura **4** no índice de nomes, **31 chaves** no índice de palavras, altura **6** nesse índice e **14 nós visitados** na última busca. Esses valores descrevem a base local observada e variam conforme os dados do ambiente.

## 3. Conclusão

A AVL permite ao Mercato aproveitar a ordem do catálogo e pesquisar por palavra ou código sem percorrer todo o conjunto a cada consulta. O experimento com 100.000 chaves ilustra o efeito do balanceamento mesmo quando os dados entram em ordem crescente. A aplicação combina os índices em memória com a consulta ao banco para entregar ao caixa uma lista ordenada com o preço e o saldo disponíveis no momento da leitura.

## 4. Referências

ADELSON-VELSKII, G. M.; LANDIS, E. M. An algorithm for organization of information. Doklady Akademii Nauk SSSR, v. 146, n. 2, p. 263–266, 1962. Disponível em [Math-Net.Ru](https://www.mathnet.ru/eng/dan/v146/i2/p263). Acesso em 27 nov. 2026.

FACULDADE SENAI FATESG. Projeto Integrador 2026-2: Engenharia de Software, 4º período. Goiânia: Faculdade SENAI FATESG, 2026. Enunciado disponível em [docs/referencias](referencias/PI2026-2_ENG4-T2.pdf).

MERCATO. ArvoreAVL.java, CatalogoProdutos.java e testes correspondentes. Goiânia, 2026. Repositório do Projeto Integrador, revisão `0fde31f`.
