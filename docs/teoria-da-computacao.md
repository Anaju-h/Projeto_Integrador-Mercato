# Relatório Técnico – Teoria da Computação

> Aplicações da Lógica Matemática e da Teoria dos Números no desenvolvimento de software. Versão final em PDF na pasta [`pdf/`](pdf).
> O enunciado cita "aplicativo de gestão de descarte de resíduos eletrônicos" (texto do PI anterior). Aplicamos ao Mercato (sistema de gestão do empório do grupo). _[Confirmar com o professor.]_

## 1. Introdução
_[Apresentar o aplicativo, os objetivos e a relação com a disciplina.]_

## 2. Parte I – Lógica Matemática e Requisitos

### 2.1 Requisitos formalizados (mínimo 5)

| Requisito / regra | Proposições | Fórmula |
| --- | --- | --- |
| RN03 – estoque nunca negativo | p: produto é físico · q: qtd ≤ estoque | venda_permitida ↔ (¬p ∨ q) |
| RN04 – venda e baixa juntas | r: venda gravada · s: estoque baixado | r ↔ s |
| RN05 – acesso gerencial | a: é administrador · g: acessa painel | g → a |
| RN02 – venda válida | i: tem ≥ 1 item · t: total = Σ subtotais | confirmar → (i ∧ t) |
| Alerta de reposição | e: estoque ≤ mínimo · f: produto físico | alerta ↔ (e ∧ f) |

### 2.2 Tabelas-verdade (mínimo 2)
_[Ex.: venda_permitida ↔ (¬p ∨ q), com as 4 combinações de p e q.]_

### 2.3 Ambiguidades, inconsistências ou contradições
_[Ex.: venda "fiado" sem cliente; serviço com estoque mínimo > 0; desconto maior que o total.]_

## 3. Parte II – Teoria dos Números e Criptografia

### 3.1 Informações que precisam de proteção
Senhas de usuários, CPF, telefone e e-mail de clientes, token de sessão e backups.

### 3.2 Fundamentos
_[Divisibilidade, números primos, MDC (algoritmo de Euclides), congruências, aritmética modular, inverso modular.]_

### 3.3 Exemplo prático: RSA com números pequenos
_[Escolher p e q primos; n = p·q; φ(n) = (p−1)(q−1); e com mdc(e, φ) = 1; d ≡ e⁻¹ (mod φ); cifrar c ≡ mᵉ (mod n); decifrar m ≡ cᵈ (mod n), com todas as contas.]_

### 3.4 Discussão
_[Relacionar ao sistema: BCrypt (hash) nas senhas, AES-GCM no CPF, TLS no tráfego.]_

## 4. Conclusão

## 5. Referências (ABNT)
