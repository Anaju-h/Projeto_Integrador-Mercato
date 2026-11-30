# Relatório técnico de Estrutura de Dados II

Faculdade SENAI FATESG · Engenharia de Software · 4º período<br>
Projeto Integrador 2026-2 · Mercato — Empório & Mercearia<br>
Alice Ferreira do Nascimento · Ana Júlia Nunes Souza · Heloisa Rodrigues Mota · João Gabriel Gonçalves Costa<br>
Goiânia · 2026

## 1. Introdução

O Mercato é um sistema de gestão para um empório e mercearia. Ele reúne o cadastro de produtos e serviços, o estoque, as vendas, as despesas e os relatórios do negócio. No caixa, o atendente nem sempre lembra o nome exato do produto: muitas vezes sabe só uma palavra, como “canastra”, ou parte do código da etiqueta.

A disciplina de Estrutura de Dados II pede que o sistema use uma estrutura do tipo árvore para receber os dados do banco antes de eles serem manipulados. Este relatório mostra como o Mercato atende a esse requisito com árvores AVL, explica o caminho dos dados entre o MySQL e a tela de vendas e compara a busca na árvore com a busca sequencial em uma lista.

## 2. Desenvolvimento

### 2.1 Estrutura escolhida

A AVL é uma árvore binária de busca que se mantém balanceada sozinha. Em cada nó, as chaves menores ficam na subárvore esquerda e as maiores, na direita. O fator de balanceamento de um nó é a altura da subárvore esquerda menos a altura da direita, e na AVL ele só pode valer −1, 0 ou 1. Quando uma inserção ou remoção quebra essa regra, a árvore faz uma rotação simples ou dupla, que reequilibra as alturas sem mudar a ordem das chaves (Adelson-Velskii; Landis, 1962).

Por causa do balanceamento, a altura de uma AVL com n chaves é proporcional a log n. Assim, busca, inserção e remoção custam O(log n) mesmo no pior caso. O percurso em ordem visita todos os nós e custa O(n). A busca por intervalo custa O(log n + k), em que k é a quantidade de chaves encontradas (Szwarcfiter; Markenzon, 2010). Escolhemos a AVL porque o catálogo precisa das duas coisas: listar os produtos em ordem alfabética e encontrar rapidamente os que começam com um trecho digitado.

### 2.2 Aplicação no Mercato

A classe genérica `ArvoreAVL<K, V>` foi escrita em Java, no pacote `estrutura`, sem usar o `TreeMap` pronto da linguagem. No pacote `produto`, a classe `CatalogoProdutos` lê do MySQL o id, a descrição e o código de cada produto ativo e monta três árvores antes de qualquer tela usar esses dados.

| Índice AVL | Chave | Uso no sistema |
|---|---|---|
| Por nome | Descrição normalizada e id | Lista de Produtos e estoque em ordem alfabética. O id separa itens com a mesma descrição. |
| Por palavra | Cada palavra da descrição e id | Busca pelo início de qualquer palavra: “canastra” encontra “Queijo Canastra meia-cura 500 g”. |
| Por código | Código do produto | Busca pelo código completo ou pelo começo dele, como “1101”. |

Antes de entrar na árvore, o texto é normalizado: os acentos são removidos e tudo fica em minúsculas. Palavras curtas e comuns, como “de”, “com” e “em”, não são indexadas. Quando o atendente digita mais de uma palavra, como “queijo serro”, o catálogo busca cada uma na árvore de palavras e fica só com os produtos que aparecem em todas. Os produtos cujo nome começa com o termo digitado vêm primeiro.

As árvores guardam apenas as chaves e os ids. Preço e estoque são lidos do banco na hora de montar a resposta, então o caixa nunca vê um saldo desatualizado. Quando um produto é criado, editado ou inativado, o sistema dispara um evento que invalida o catálogo, e as árvores são montadas de novo na consulta seguinte. A busca da tela Nova venda e a lista da tela Produtos e estoque usam esse catálogo. A rota `GET /api/produtos/indice` informa o tamanho e a altura das árvores, e esses números aparecem no rodapé da lista de produtos para o administrador.

### 2.3 Testes e evidências

| Cenário | Resultado |
|---|---|
| Inserção em sequência | 1.000 chaves inseridas em ordem crescente ficaram em ordem e com altura 10, a mínima possível. |
| Intervalo e remoção | A busca por intervalo devolveu as chaves em ordem e a chave removida deixou de ser encontrada. |
| Catálogo | Os testes conferiram a ordem alfabética, a busca sem acentos, a busca com várias palavras, a busca por código e a recarga do índice. |
| Medição com 100.000 chaves | Com as chaves de 1 a 100.000 inseridas em ordem, a AVL ficou com altura 17 e fez 99.983 rotações. A busca da chave 73.519 visitou 16 nós. |

A inserção em ordem crescente é o pior caso de uma árvore binária de busca comum, que nesse cenário vira uma lista com altura 100.000. Uma busca sequencial nessa mesma ordem compara 73.519 elementos até achar a chave 73.519 e chega a 100.000 comparações no pior caso. Na AVL, a mesma busca visitou **16 nós**. Os dois números contam comparações, não tempo de execução.

Na base de demonstração do sistema, com **34 produtos ativos**, a busca `cafe` retornou os códigos **1101** (Café especial em grãos 250 g) e **1102** (Café moído torra média 500 g). Em seguida, `GET /api/produtos/indice` mostrou altura **6** no índice de nomes, que é a menor altura possível para 34 chaves, **162 chaves** no índice de palavras, com altura **9**, e **18 nós visitados** na busca. Uma busca sequencial teria de abrir as 34 descrições e examinar suas 162 palavras.

## 3. Conclusão

Sem a árvore, cada busca do caixa teria de percorrer o catálogo inteiro, e esse custo cresceria junto com o número de produtos. Com a AVL, o número de nós visitados acompanha a altura da árvore, que no teste com 100.000 chaves ficou em 17. O balanceamento automático também protege o sistema do pior caso: mesmo com os produtos cadastrados em ordem, a árvore não degenera em uma lista.

Para o grupo, o trabalho mostrou que a escolha da estrutura de dados aparece na experiência de quem usa o sistema. O atendente digita uma palavra e encontra o produto na hora, com preço e estoque atualizados, enquanto a mesma estrutura entrega ao administrador a lista ordenada do catálogo.

## 4. Referências

ADELSON-VELSKII, G. M.; LANDIS, E. M. An algorithm for organization of information. **Doklady Akademii Nauk SSSR**, v. 146, n. 2, p. 263–266, 1962. Disponível em: [Math-Net.Ru](https://www.mathnet.ru/eng/dan/v146/i2/p263). Acesso em: 27 nov. 2026.

FACULDADE SENAI FATESG. **Projeto Integrador 2026-2**: Engenharia de Software, 4º período. Goiânia: Faculdade SENAI FATESG, 2026. Enunciado disponível em [docs/referencias](referencias/PI2026-2_ENG4-T2.pdf).

MERCATO. **ArvoreAVL.java, CatalogoProdutos.java e testes correspondentes**. Goiânia, 2026. Repositório do Projeto Integrador, revisão `0fde31f`.

SZWARCFITER, J. L.; MARKENZON, L. **Estruturas de dados e seus algoritmos**. 3. ed. Rio de Janeiro: LTC, 2010.
