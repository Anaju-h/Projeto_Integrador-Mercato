package br.senai.fatesg.comercioagil.usuario;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.senai.fatesg.comercioagil.comum.excecao.RecursoNaoEncontradoException;
import br.senai.fatesg.comercioagil.comum.excecao.RegraNegocioException;

@Service
public class UsuarioService {
    private static final String ADMIN = "ADMINISTRADOR";

    private final UsuarioRepository usuarios;
    private final PerfilRepository perfis;
    private final PasswordEncoder encoder;

    public UsuarioService(UsuarioRepository usuarios, PerfilRepository perfis, PasswordEncoder encoder) {
        this.usuarios = usuarios;
        this.perfis = perfis;
        this.encoder = encoder;
    }

    @Transactional(readOnly = true)
    public List<UsuarioController.Resposta> listar() {
        return usuarios.findAll(Sort.by("nome", "id")).stream().map(this::resposta).toList();
    }

    @Transactional
    public UsuarioController.Resposta criar(Integer autor, String nome, String email, String perfil, String senha) {
        bloquearAlteracoes(autor);
        var usuario = new Usuario();
        preencher(usuario, nome, email, perfil);
        usuario.setSenhaHash(cifrarSenha(senha));
        return resposta(usuarios.save(usuario));
    }

    @Transactional
    public UsuarioController.Resposta atualizar(Integer autor, Integer id, String nome, String email, String perfil) {
        bloquearAlteracoes(autor);
        var usuario = buscar(id);
        if (!ADMIN.equals(perfil)) {
            if (id.equals(autor)) {
                throw new RegraNegocioException("Você não pode retirar seu próprio perfil de administrador.");
            }
            validarUltimoAdministrador(usuario);
        }
        preencher(usuario, nome, email, perfil);
        return resposta(usuario);
    }

    @Transactional
    public void redefinirSenha(Integer autor, Integer id, String senha) {
        bloquearAlteracoes(autor);
        buscar(id).setSenhaHash(cifrarSenha(senha));
    }

    @Transactional
    public void alterarAtivo(Integer autor, Integer id, boolean ativo) {
        bloquearAlteracoes(autor);
        var usuario = buscar(id);
        if (!ativo) {
            if (id.equals(autor)) {
                throw new RegraNegocioException("Você não pode inativar sua própria conta.");
            }
            validarUltimoAdministrador(usuario);
        }
        usuario.setAtivo(ativo);
    }

    private void bloquearAlteracoes(Integer autor) {
        // Serializa alterações de contas e verifica se o autor ainda tem acesso após obter o bloqueio.
        perfis.bloquearPerfilAdministrador();
        var administrador = buscar(autor);
        if (!administrador.getAtivo() || !ADMIN.equals(administrador.getPerfil().getNome())) {
            throw new AccessDeniedException("Acesso restrito a administradores ativos.");
        }
    }

    private void validarUltimoAdministrador(Usuario usuario) {
        if (usuario.getAtivo() && ADMIN.equals(usuario.getPerfil().getNome())
                && usuarios.countByPerfilNomeAndAtivoTrue(ADMIN) <= 1) {
            throw new RegraNegocioException("É preciso ter pelo menos um administrador ativo.");
        }
    }

    private void preencher(Usuario usuario, String nome, String email, String perfil) {
        String emailNormalizado = email.strip().toLowerCase(Locale.ROOT);
        usuarios.findByEmailIgnoreCase(emailNormalizado)
            .filter(outro -> !outro.getId().equals(usuario.getId()))
            .ifPresent(outro -> {
                String mensagem = "Já existe um usuário com este e-mail.";
                throw new RegraNegocioException(mensagem, Map.of("email", mensagem));
            });
        usuario.setNome(nome.strip());
        usuario.setEmail(emailNormalizado);
        usuario.setPerfil(perfis.findByNome(perfil).orElseThrow(() -> new RecursoNaoEncontradoException("Perfil", perfil)));
    }

    private String cifrarSenha(String senha) {
        if (senha.getBytes(StandardCharsets.UTF_8).length > 72) {
            String mensagem = "A senha deve ter no máximo 72 bytes.";
            throw new RegraNegocioException(mensagem, Map.of("senha", mensagem));
        }
        return encoder.encode(senha);
    }

    private Usuario buscar(Integer id) {
        return usuarios.findById(id).orElseThrow(() -> new RecursoNaoEncontradoException("Usuário", id));
    }

    private UsuarioController.Resposta resposta(Usuario usuario) {
        return new UsuarioController.Resposta(usuario.getId(), usuario.getNome(), usuario.getEmail(),
            usuario.getPerfil().getNome(), usuario.getAtivo(), usuario.getUltimoAcesso(), usuario.getCriadoEm());
    }
}
