package br.senai.fatesg.comercioagil.produto;

import java.math.BigDecimal;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import br.senai.fatesg.comercioagil.categoria.Categoria;
import br.senai.fatesg.comercioagil.fornecedor.Fornecedor;

@Entity
@Table(name = "produto")
@Getter
@Setter
public class Produto {
    public enum Tipo { FISICO, SERVICO }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String codigo;
    private String descricao;
    @Enumerated(EnumType.STRING)
    private Tipo tipo;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "categoria_id")
    private Categoria categoria;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fornecedor_id")
    private Fornecedor fornecedor;
    private BigDecimal precoVenda;
    private BigDecimal precoCusto;
    @Column(name = "estoque_atual", insertable = false, updatable = false)
    private int estoqueAtual;
    private int estoqueMinimo;
    private boolean ativo = true;
}
