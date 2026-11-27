package br.senai.fatesg.comercioagil.cliente;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.senai.fatesg.comercioagil.comum.cripto.CriptoConverter;
import br.senai.fatesg.comercioagil.comum.excecao.RecursoNaoEncontradoException;
import br.senai.fatesg.comercioagil.comum.excecao.RegraNegocioException;

@Service
public class ClienteService {
    private final ClienteRepository clientes;
    private final CriptoConverter cripto;

    public ClienteService(ClienteRepository clientes, CriptoConverter cripto) {
        this.clientes = clientes;
        this.cripto = cripto;
    }

    @Transactional(readOnly = true)
    public List<ClienteDTO.Response> listar(boolean admin) {
        return clientes.listarAtivos(admin).stream().map(this::resposta).toList();
    }

    @Transactional
    public ClienteDTO.Response criar(ClienteDTO.Request req, boolean admin) {
        String cpf = validarECifrar(req);
        return resposta(clientes.consultar(clientes.criar(req, cpf), admin));
    }

    @Transactional
    public ClienteDTO.Response atualizar(Integer id, ClienteDTO.Request req, boolean admin) {
        if (!bloquearAtivo(id)) throw new RegraNegocioException("Este cliente está inativo.");
        clientes.atualizar(id, req, validarECifrar(req));
        return resposta(clientes.consultar(id, admin));
    }

    @Transactional
    public void inativar(Integer id) {
        bloquearAtivo(id);
        clientes.inativar(id);
    }

    private boolean bloquearAtivo(Integer id) {
        return clientes.bloquearAtivo(id).orElseThrow(() -> new RecursoNaoEncontradoException("Cliente", id));
    }

    private String validarECifrar(ClienteDTO.Request req) {
        if (req.getNome().strip().length() < 3) {
            String mensagem = "Informe o nome com pelo menos 3 caracteres.";
            throw new RegraNegocioException(mensagem, Map.of("nome", mensagem));
        }

        // LGPD: o operador recebe e-mail e telefone mascarados; um valor mascarado nunca pode ser gravado
        if (req.getEmail() != null && req.getEmail().contains("*")) {
            String mensagem = "Este e-mail está protegido. Só o administrador pode alterá-lo.";
            throw new RegraNegocioException(mensagem, Map.of("email", mensagem));
        }

        String cpf = req.getCpf();
        if (cpf != null && (cpf.chars().distinct().count() == 1
                || digito(cpf, 9) != cpf.charAt(9) - '0'
                || digito(cpf, 10) != cpf.charAt(10) - '0')) {
            String mensagem = "CPF inválido. Confira os números.";
            throw new RegraNegocioException(mensagem, Map.of("cpf", mensagem));
        }
        return cripto.convertToDatabaseColumn(cpf);
    }

    private static int digito(String cpf, int quantidade) {
        int soma = 0;
        for (int i = 0; i < quantidade; i++) {
            soma += (cpf.charAt(i) - '0') * (quantidade + 1 - i);
        }
        int resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    }

    private ClienteDTO.Response resposta(ClienteRepository.Resumo cliente) {
        String cpf = cripto.convertToEntityAttribute(cliente.cpfCifrado());
        String cpfMascarado = cpf == null ? null : "***." + cpf.substring(3, 6) + "." + cpf.substring(6, 9) + "-**";
        return new ClienteDTO.Response(cliente.id(), cliente.nome(), cpfMascarado, cliente.telefone(),
            cliente.email(), cliente.consentimento(), cliente.totalComprado(), cliente.ultimaCompra(),
            cliente.valorAReceber());
    }
}
