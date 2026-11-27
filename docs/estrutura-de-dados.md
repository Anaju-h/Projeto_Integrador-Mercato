# Relatório Técnico – Estrutura de Dados II

> Entrega: relatório técnico (ABNT) relacionando a estrutura de dados ao sistema. Versão final em PDF na pasta [`pdf/`](pdf).

## 1. Introdução
_[Apresentar o Mercato, o objetivo do relatório e a relação com a disciplina.]_

## 2. Desenvolvimento

### 2.1 Estrutura escolhida: árvore AVL
_[Definição: árvore binária de busca auto-balanceada; fator de balanceamento ∈ {-1, 0, 1}; rotações simples e duplas; complexidade O(log n) para busca, inserção e remoção.]_

### 2.2 Aplicação no sistema

- **Implementação:** `backend/.../estrutura/ArvoreAVL.java`, genérica (`ArvoreAVL<K, V>`) e própria, sem usar `TreeMap`. Tem inserção, remoção, busca, percurso em ordem e busca por intervalo, com rotações simples e duplas. Também conta as rotações feitas e os nós visitados em cada consulta.
- **Onde é usada:** `backend/.../produto/CatalogoProdutos.java`. Os produtos ativos são lidos do banco e inseridos em **três árvores AVL** antes de qualquer tela usá-los:

| Árvore | Chave | Para quê |
| --- | --- | --- |
| `porNome` | descrição normalizada + id | Lista de produtos em ordem alfabética (percurso em ordem) |
| `porPalavra` | cada palavra da descrição + id | Busca por qualquer palavra do nome: "canastra" encontra "Queijo Canastra meia-cura" |
| `porCodigo` | código do produto | Busca pelo código (ex.: "1101") |

- **Busca:** o termo é normalizado (sem acentos, minúsculas). Para cada palavra digitada, a árvore `porPalavra` devolve os produtos cujas palavras começam com ela, pelo `intervalo(palavra, palavra + '\uffff')`, em O(log n + k). Com várias palavras ("queijo serro"), os resultados são cruzados (interseção). O resultado mostra primeiro os nomes que começam pelo termo.
- **Telas que usam:** lista de **Produtos e estoque** (ordem da árvore), busca da **Nova venda** e rodapé da lista de produtos com os números da árvore (só para o administrador).
- **Dados sempre atuais:** as árvores guardam a organização (ordem e índices) e os ids. Preço e estoque são lidos do banco na hora, então nunca aparece estoque desatualizado. O catálogo é recarregado quando um produto é criado, editado ou inativado (`DadosAlteradosEvent`).
- **Rota de métricas:** `GET /api/produtos/indice` devolve o número de produtos, a altura de cada árvore, a altura mínima possível, as rotações e as comparações da última busca.

### 2.3 Testes e evidências

| Teste | O que comprova | Resultado |
| --- | --- | --- |
| `ArvoreAVLTest.mantemOrdemEBalanceamentoComInsercoesEmSequencia` | 1.000 inserções em ordem crescente (pior caso de uma árvore binária comum) | Ordem correta e altura O(log n) |
| `ArvoreAVLTest.alturaFicaNoMinimoTeoricoEBuscaVisitaPoucosNos` | 100.000 inserções em ordem crescente | Altura 17, igual à mínima possível ⌈log₂(100.001)⌉ = 17. Uma busca compara 16 nós; numa lista seriam até 100.000 |
| `ArvoreAVLTest.buscaPorIntervaloERemocao` | Busca por intervalo e remoção | Correta |
| `CatalogoProdutosTest` | Ordem alfabética, busca por palavra sem acento, várias palavras, código, recarga só quando produto muda | Correta |

Com os 34 produtos do empório, a árvore por nome tem **altura 6**, a mínima possível para 34 nós, e a árvore de palavras indexa **162 palavras** com altura 9. Uma busca como "canastra" compara cerca de 15 nós no total.

_[Completar: comparação com uma lista linear (busca sequencial O(n)) e prints da tela de Produtos mostrando o rodapé com os números da árvore.]_

## 3. Conclusão
_[Reflexão sobre a importância da estrutura de dados no sistema.]_

## 4. Referências (ABNT)
- CORMEN, T. H. et al. **Algoritmos: teoria e prática**. 3. ed. Rio de Janeiro: Elsevier, 2012.
- ADELSON-VELSKY, G. M.; LANDIS, E. M. An algorithm for the organization of information. **Soviet Mathematics Doklady**, v. 3, p. 1259–1263, 1962.
- _[completar]_
