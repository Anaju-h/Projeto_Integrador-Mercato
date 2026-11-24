package br.senai.fatesg.comercioagil.fornecedor;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "fornecedor")
@Getter
@Setter
public class Fornecedor {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String razaoSocial;
    private String cnpj;
    private String contato;
    private String telefone;
    private String email;
    private boolean ativo = true;
}
