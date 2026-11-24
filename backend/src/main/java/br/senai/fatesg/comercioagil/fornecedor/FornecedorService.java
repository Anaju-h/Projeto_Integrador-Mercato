package br.senai.fatesg.comercioagil.fornecedor;

import java.sql.SQLException;
import java.util.List;
import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.senai.fatesg.comercioagil.comum.excecao.RecursoNaoEncontradoException;
import br.senai.fatesg.comercioagil.comum.excecao.RegraNegocioException;

@Service
public class FornecedorService {
    private final FornecedorRepository repo;

    public FornecedorService(FornecedorRepository repo) {
        this.repo = repo;
    }

    @Transactional(readOnly = true)
    public List<FornecedorDTO.Response> listar() {
        return repo.listarAtivos().stream().map(this::resposta).toList();
    }

    @Transactional
    public FornecedorDTO.Response criar(FornecedorDTO.Request req) {
        return salvar(new Fornecedor(), req);
    }

    @Transactional
    public FornecedorDTO.Response atualizar(Integer id, FornecedorDTO.Request req) {
        var fornecedor = buscar(id);
        if (!fornecedor.isAtivo()) {
            throw new RegraNegocioException("Este fornecedor está inativo.");
        }
        return salvar(fornecedor, req);
    }

    @Transactional
    public void inativar(Integer id) {
        buscar(id).setAtivo(false);
        repo.flush();
        repo.desvincularProdutos(id);
    }

    private Fornecedor buscar(Integer id) {
        return repo.bloquearPorId(id).orElseThrow(() -> new RecursoNaoEncontradoException("Fornecedor", id));
    }

    private FornecedorDTO.Response salvar(Fornecedor fornecedor, FornecedorDTO.Request req) {
        // Cadastros antigos podem manter o CNPJ já gravado ao editar outros campos.
        if (!req.cnpj().equals(fornecedor.getCnpj()) && !cnpjValido(req.cnpj())) {
            String mensagem = "CNPJ inválido. Confira os números.";
            throw new RegraNegocioException(mensagem, Map.of("cnpj", mensagem));
        }
        fornecedor.setRazaoSocial(req.razaoSocial().strip());
        fornecedor.setCnpj(req.cnpj());
        fornecedor.setContato(req.contato());
        fornecedor.setTelefone(req.telefone());
        fornecedor.setEmail(req.email());
        try {
            repo.saveAndFlush(fornecedor);
        } catch (DataIntegrityViolationException e) {
            if (e.getMostSpecificCause() instanceof SQLException sql && sql.getErrorCode() == 1062) {
                String mensagem = "Já existe um fornecedor com este CNPJ.";
                throw new RegraNegocioException(mensagem, Map.of("cnpj", mensagem));
            }
            throw e;
        }
        return resposta(repo.consultarResumo(fornecedor.getId()));
    }

    private static boolean cnpjValido(String cnpj) {
        return cnpj.chars().distinct().count() > 1
            && digitoVerificador(cnpj, 12) == cnpj.charAt(12) - '0'
            && digitoVerificador(cnpj, 13) == cnpj.charAt(13) - '0';
    }

    private static int digitoVerificador(String cnpj, int quantidade) {
        int soma = 0;
        for (int i = 0; i < quantidade; i++) {
            int peso = 2 + (quantidade - i - 1) % 8;
            soma += (cnpj.charAt(i) - '0') * peso;
        }
        int resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    }

    private FornecedorDTO.Response resposta(FornecedorRepository.Resumo fornecedor) {
        return new FornecedorDTO.Response(fornecedor.getId(), fornecedor.getRazaoSocial(), fornecedor.getCnpj(),
            fornecedor.getContato(), fornecedor.getTelefone(), fornecedor.getEmail(),
            fornecedor.getQuantidadeProdutos(), fornecedor.getComprasNoMes());
    }
}
