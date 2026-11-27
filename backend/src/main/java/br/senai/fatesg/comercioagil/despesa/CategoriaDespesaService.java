package br.senai.fatesg.comercioagil.despesa;

import java.sql.SQLException;
import java.util.List;
import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.senai.fatesg.comercioagil.categoria.CategoriaDTO;
import br.senai.fatesg.comercioagil.comum.excecao.RecursoNaoEncontradoException;
import br.senai.fatesg.comercioagil.comum.excecao.RegraNegocioException;

@Service
public class CategoriaDespesaService {
    private final DespesaRepository repo;

    public CategoriaDespesaService(DespesaRepository repo) {
        this.repo = repo;
    }

    @Transactional(readOnly = true)
    public List<CategoriaDTO.Response> listar() {
        return repo.categoriasAtivas();
    }

    @Transactional
    public CategoriaDTO.Response salvar(Integer id, CategoriaDTO.Request req) {
        String nome = req.nome().strip();
        try {
            if (id == null) {
                return new CategoriaDTO.Response(repo.criarCategoria(nome), nome, true);
            }
            var categoria = buscar(id);
            repo.renomearCategoria(id, nome);
            return new CategoriaDTO.Response(id, nome, categoria.ativo());
        } catch (DataIntegrityViolationException e) {
            if (e.getMostSpecificCause() instanceof SQLException sql && sql.getErrorCode() == 1062) {
                String mensagem = "Já existe uma categoria de despesa com este nome.";
                throw new RegraNegocioException(mensagem, Map.of("nome", mensagem));
            }
            throw e;
        }
    }

    @Transactional
    public void inativar(Integer id) {
        buscar(id);
        repo.inativarCategoria(id);
    }

    private CategoriaDTO.Response buscar(Integer id) {
        return repo.bloquearCategoria(id).orElseThrow(() -> new RecursoNaoEncontradoException("Categoria de despesa", id));
    }
}
