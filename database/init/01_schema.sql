-- =====================================================================
-- Comércio Ágil · 01 · Schema (MySQL 8.4)
-- Tabelas no singular, snake_case. Exclusão física evitada: usa-se `ativo`.
-- =====================================================================
SET NAMES utf8mb4;

CREATE TABLE perfil (
  id          TINYINT UNSIGNED PRIMARY KEY,
  nome        VARCHAR(30)  NOT NULL UNIQUE,              -- ADMINISTRADOR | OPERADOR
  descricao   VARCHAR(150) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE usuario (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome           VARCHAR(100) NOT NULL,
  email          VARCHAR(150) NOT NULL UNIQUE,
  senha_hash     VARCHAR(100) NOT NULL,                  -- BCrypt (nunca a senha)
  perfil_id      TINYINT UNSIGNED NOT NULL,
  ativo          BOOLEAN NOT NULL DEFAULT TRUE,
  ultimo_acesso  DATETIME NULL,
  criado_em      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuario_perfil FOREIGN KEY (perfil_id) REFERENCES perfil(id)
) ENGINE=InnoDB;

CREATE TABLE categoria (
  id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome      VARCHAR(60) NOT NULL UNIQUE,
  ativo     BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

CREATE TABLE fornecedor (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  razao_social  VARCHAR(150) NOT NULL,
  cnpj          CHAR(14)     NOT NULL UNIQUE,            -- só dígitos
  contato       VARCHAR(100) NULL,
  telefone      VARCHAR(15)  NULL,
  email         VARCHAR(150) NULL,
  ativo         BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT ck_fornecedor_cnpj CHECK (cnpj REGEXP '^[0-9]{14}$')
) ENGINE=InnoDB;

CREATE TABLE produto (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  codigo          VARCHAR(20)  NOT NULL UNIQUE,
  descricao       VARCHAR(120) NOT NULL,
  tipo            ENUM('FISICO','SERVICO') NOT NULL DEFAULT 'FISICO',
  categoria_id    INT UNSIGNED NOT NULL,
  fornecedor_id   INT UNSIGNED NULL,                     -- fornecedor principal
  preco_venda     DECIMAL(10,2) NOT NULL,
  preco_custo     DECIMAL(10,2) NOT NULL DEFAULT 0,
  estoque_atual   INT NOT NULL DEFAULT 0,                -- mantido pelas triggers de movimentação
  estoque_minimo  INT NOT NULL DEFAULT 0,
  ativo           BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_produto_categoria  FOREIGN KEY (categoria_id)  REFERENCES categoria(id),
  CONSTRAINT fk_produto_fornecedor FOREIGN KEY (fornecedor_id) REFERENCES fornecedor(id),
  CONSTRAINT ck_produto_preco      CHECK (preco_venda >= 0 AND preco_custo >= 0),
  CONSTRAINT ck_produto_estoque    CHECK (estoque_atual >= 0 AND estoque_minimo >= 0)
) ENGINE=InnoDB;

CREATE TABLE cliente (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome           VARCHAR(100) NOT NULL,
  cpf_cifrado    VARCHAR(255) NULL,                      -- LGPD: AES-GCM aplicado pela API
  telefone       VARCHAR(15)  NULL,
  email          VARCHAR(150) NULL,
  consentimento  BOOLEAN NOT NULL DEFAULT FALSE,         -- LGPD: aceite para contato
  ativo          BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE venda (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cliente_id       INT UNSIGNED NULL,                    -- NULL = cliente avulso
  usuario_id       INT UNSIGNED NOT NULL,
  data_hora        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  forma_pagamento  ENUM('DINHEIRO','PIX','CARTAO_CREDITO','CARTAO_DEBITO','FIADO') NOT NULL,
  status           ENUM('CONCLUIDA','A_RECEBER','CANCELADA') NOT NULL DEFAULT 'CONCLUIDA',
  desconto         DECIMAL(10,2) NOT NULL DEFAULT 0,
  total            DECIMAL(10,2) NOT NULL DEFAULT 0,     -- recalculado por trigger (soma dos subtotais − desconto)
  CONSTRAINT fk_venda_cliente FOREIGN KEY (cliente_id) REFERENCES cliente(id),
  CONSTRAINT fk_venda_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id),
  CONSTRAINT ck_venda_valores CHECK (desconto >= 0 AND total >= 0),
  INDEX ix_venda_data (data_hora)
) ENGINE=InnoDB;

CREATE TABLE item_venda (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  venda_id        INT UNSIGNED NOT NULL,
  produto_id      INT UNSIGNED NOT NULL,
  quantidade      INT NOT NULL,
  preco_unitario  DECIMAL(10,2) NOT NULL,
  subtotal        DECIMAL(12,2) AS (quantidade * preco_unitario) STORED,
  CONSTRAINT fk_item_venda   FOREIGN KEY (venda_id)   REFERENCES venda(id),
  CONSTRAINT fk_item_produto FOREIGN KEY (produto_id) REFERENCES produto(id),
  CONSTRAINT ck_item_valores CHECK (quantidade > 0 AND preco_unitario >= 0),
  UNIQUE KEY uk_item_venda_produto (venda_id, produto_id)
) ENGINE=InnoDB;

CREATE TABLE movimentacao_estoque (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  produto_id  INT UNSIGNED NOT NULL,
  tipo        ENUM('ENTRADA','SAIDA') NOT NULL,
  quantidade  INT NOT NULL,
  motivo      VARCHAR(120) NOT NULL,
  venda_id    INT UNSIGNED NULL,                         -- preenchido nas saídas por venda
  usuario_id  INT UNSIGNED NOT NULL,
  criado_em   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_mov_produto FOREIGN KEY (produto_id) REFERENCES produto(id),
  CONSTRAINT fk_mov_venda   FOREIGN KEY (venda_id)   REFERENCES venda(id),
  CONSTRAINT fk_mov_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id),
  CONSTRAINT ck_mov_qtd     CHECK (quantidade > 0),
  INDEX ix_mov_produto_data (produto_id, criado_em)
) ENGINE=InnoDB;

CREATE TABLE categoria_despesa (
  id     INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome   VARCHAR(60) NOT NULL UNIQUE,
  ativo  BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

CREATE TABLE despesa (
  id                    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  categoria_despesa_id  INT UNSIGNED NOT NULL,
  fornecedor_id         INT UNSIGNED NULL,
  descricao             VARCHAR(150) NOT NULL,
  valor                 DECIMAL(10,2) NOT NULL,
  data_despesa          DATE NOT NULL,
  usuario_id            INT UNSIGNED NOT NULL,
  criado_em             DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_despesa_categoria  FOREIGN KEY (categoria_despesa_id) REFERENCES categoria_despesa(id),
  CONSTRAINT fk_despesa_fornecedor FOREIGN KEY (fornecedor_id) REFERENCES fornecedor(id),
  CONSTRAINT fk_despesa_usuario    FOREIGN KEY (usuario_id) REFERENCES usuario(id),
  CONSTRAINT ck_despesa_valor      CHECK (valor > 0),
  INDEX ix_despesa_data (data_despesa)
) ENGINE=InnoDB;

CREATE TABLE alerta (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tipo             ENUM('REPOSICAO','RISCO_RUPTURA','DESPESA_FORA_PADRAO','CURVA_ABC') NOT NULL,
  referencia_tipo  ENUM('PRODUTO','DESPESA','PERIODO') NOT NULL,
  referencia_id    INT UNSIGNED NULL,
  titulo           VARCHAR(150) NOT NULL,
  dados_entrada    TEXT NOT NULL,                        -- justificativa: o que foi lido
  regra            TEXT NOT NULL,                        -- justificativa: regra/fórmula aplicada
  resultado        TEXT NOT NULL,                        -- justificativa: o que a regra concluiu
  status           ENUM('ATIVO','VISTO','RESOLVIDO') NOT NULL DEFAULT 'ATIVO',
  criado_em        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX ix_alerta_status (status, tipo)
) ENGINE=InnoDB;

-- Limites configuráveis das regras inteligentes
CREATE TABLE parametro (
  chave      VARCHAR(50) PRIMARY KEY,
  valor      DECIMAL(10,2) NOT NULL,
  descricao  VARCHAR(200) NOT NULL
) ENGINE=InnoDB;
