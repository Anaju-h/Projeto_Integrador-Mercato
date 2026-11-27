package br.senai.fatesg.comercioagil.seguranca;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import br.senai.fatesg.comercioagil.usuario.PerfilRepository;
import br.senai.fatesg.comercioagil.usuario.Usuario;
import br.senai.fatesg.comercioagil.usuario.UsuarioRepository;

/**
 * Cria os usuários iniciais a partir do .env. Nenhuma senha fica no código ou no SQL.
 * - administrador: se não houver nenhum administrador ativo;
 * - operador de demonstração (opcional): se OPERADOR_EMAIL estiver preenchido e ainda não existir usuário com esse e-mail.
 * Também garante os parâmetros de regras criados depois da primeira versão do banco.
 */
@Component
public class DadosIniciais implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DadosIniciais.class);

    private final UsuarioRepository usuarios;
    private final PerfilRepository perfis;
    private final PasswordEncoder encoder;
    private final JdbcClient db;
    @Value("${app.admin.nome}")  private String nome;
    @Value("${app.admin.email}") private String email;
    @Value("${app.admin.senha}") private String senha;
    @Value("${app.operador.nome:}")  private String operadorNome;
    @Value("${app.operador.email:}") private String operadorEmail;
    @Value("${app.operador.senha:}") private String operadorSenha;

    public DadosIniciais(UsuarioRepository usuarios, PerfilRepository perfis, PasswordEncoder encoder, JdbcClient db) {
        this.usuarios = usuarios;
        this.perfis = perfis;
        this.encoder = encoder;
        this.db = db;
    }

    @Override
    @Transactional
    public void run(String... args) {
        // Parâmetro criado depois da primeira versão do banco: garante que exista também em bancos antigos
        db.sql("""
            INSERT IGNORE INTO parametro (chave, valor, descricao)
            VALUES ('DESCONTO_LIMITE_OPERADOR', 10, 'Desconto máximo que o operador pode dar (% do subtotal)')
            """).update();
        if (!usuarios.existsByPerfilNomeAndAtivoTrue("ADMINISTRADOR")) {
            criar(nome, email, senha, "ADMINISTRADOR");
            log.info("Administrador inicial criado: {}", email);
        }
        if (operadorEmail != null && !operadorEmail.isBlank() && operadorSenha != null && !operadorSenha.isBlank()
                && usuarios.findByEmailIgnoreCase(operadorEmail.strip()).isEmpty()) {
            criar(operadorNome == null || operadorNome.isBlank() ? "Operador" : operadorNome.strip(), operadorEmail.strip(), operadorSenha, "OPERADOR");
            log.info("Operador de demonstração criado: {}", operadorEmail);
        }
    }

    private void criar(String nomeUsuario, String emailUsuario, String senhaUsuario, String perfil) {
        var usuario = new Usuario();
        usuario.setNome(nomeUsuario);
        usuario.setEmail(emailUsuario);
        usuario.setSenhaHash(encoder.encode(senhaUsuario));
        usuario.setPerfil(perfis.findByNome(perfil).orElseThrow());
        usuario.setAtivo(true);
        usuarios.save(usuario);
    }
}
