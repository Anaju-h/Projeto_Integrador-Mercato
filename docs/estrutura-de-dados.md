# Relatório Técnico – Estrutura de Dados II

> Entrega: relatório técnico (ABNT) relacionando a estrutura de dados ao sistema. Versão final em PDF na pasta [`pdf/`](pdf).

## 1. Introdução
_[Apresentar o Comércio Ágil, o objetivo do relatório e a relação com a disciplina.]_

## 2. Desenvolvimento

### 2.1 Estrutura escolhida: árvore AVL
_[Definição: árvore binária de busca auto-balanceada; fator de balanceamento ∈ {-1, 0, 1}; rotações simples e duplas; complexidade O(log n) para busca, inserção e remoção.]_

### 2.2 Aplicação no sistema
- **Onde:** `backend/.../estrutura/ArvoreAVL.java` (implementação própria, sem `TreeMap`).
- **Como os dados chegam:** os produtos ativos são lidos do banco e inseridos na árvore (chave = descrição normalizada) **antes** de serem usados pelo sistema.
- **Para quê:** busca por prefixo na tela de Nova venda (`intervalo(prefixo, prefixo + '￿')`, O(log n + k)) e listagem ordenada pelo percurso em ordem.
- **Atualização:** a árvore é recarregada quando produtos ou estoque mudam (`DadosAlteradosEvent`).

### 2.3 Testes e evidências
_[Resultados do `ArvoreAVLTest`: 1000 inserções em sequência → altura 10; comparação com lista linear.]_

## 3. Conclusão
_[Reflexão sobre a importância da estrutura de dados no sistema.]_

## 4. Referências (ABNT)
- CORMEN, T. H. et al. **Algoritmos: teoria e prática**. 3. ed. Rio de Janeiro: Elsevier, 2012.
- ADELSON-VELSKY, G. M.; LANDIS, E. M. An algorithm for the organization of information. **Soviet Mathematics Doklady**, v. 3, p. 1259–1263, 1962.
- _[completar]_
