package br.senai.fatesg.comercioagil.seguranca;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import br.senai.fatesg.comercioagil.usuario.PerfilRepository;
import br.senai.fatesg.comercioagil.usuario.Usuario;
import br.senai.fatesg.comercioagil.usuario.UsuarioRepository;

/** Cria o primeiro administrador (dados do .env) se não houver nenhum ativo. Nenhuma senha fica no código ou no SQL. */
@Component
public class DadosIniciais implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DadosIniciais.class);

    private final UsuarioRepository usuarios;
    private final PerfilRepository perfis;
    private final PasswordEncoder encoder;
    @Value("${app.admin.nome}")  private String nome;
    @Value("${app.admin.email}") private String email;
    @Value("${app.admin.senha}") private String senha;

    public DadosIniciais(UsuarioRepository usuarios, PerfilRepository perfis, PasswordEncoder encoder) {
        this.usuarios = usuarios;
        this.perfis = perfis;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (usuarios.existsByPerfilNomeAndAtivoTrue("ADMINISTRADOR")) return;
        var admin = new Usuario();
        admin.setNome(nome);
        admin.setEmail(email);
        admin.setSenhaHash(encoder.encode(senha));
        admin.setPerfil(perfis.findByNome("ADMINISTRADOR").orElseThrow());
        admin.setAtivo(true);
        usuarios.save(admin);
        log.info("Administrador inicial criado: {}", email);
    }
}
