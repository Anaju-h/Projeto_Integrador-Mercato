package br.senai.fatesg.comercioagil.usuario;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "perfil")
public class Perfil {
    @Id
    private Integer id;
    private String nome;        // ADMINISTRADOR | OPERADOR
    private String descricao;
}
