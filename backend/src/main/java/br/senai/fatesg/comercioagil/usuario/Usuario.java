package br.senai.fatesg.comercioagil.usuario;

import java.time.LocalDateTime;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.DynamicUpdate;
import org.hibernate.annotations.Generated;

@Getter
@Setter
@Entity
@DynamicUpdate
@Table(name = "usuario")
public class Usuario {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String nome;
    private String email;

    @Column(name = "senha_hash")
    private String senhaHash;          // BCrypt

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "perfil_id")
    private Perfil perfil;

    private Boolean ativo = true;

    @Column(name = "ultimo_acesso")
    private LocalDateTime ultimoAcesso;

    @Generated
    @Column(name = "criado_em", insertable = false, updatable = false)
    private LocalDateTime criadoEm;
}
