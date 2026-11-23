package br.senai.fatesg.comercioagil.categoria;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.senai.fatesg.comercioagil.comum.excecao.RecursoNaoEncontradoException;
import br.senai.fatesg.comercioagil.comum.excecao.RegraNegocioException;

/**
 * MÓDULO MODELO. Copie esta estrutura (Entidade + DTO + Mapper + Repository + Service + Controller)
 * para clientes, fornecedores, produtos, despesas etc. Regras de negócio ficam SEMPRE no Service.
 */
@Service
public class CategoriaService {

    private final CategoriaRepository repo;
    private final CategoriaMapper mapper;

    public CategoriaService(CategoriaRepository repo, CategoriaMapper mapper) {
        this.repo = repo;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<CategoriaDTO.Response> listarAtivas() {
        return mapper.paraResponse(repo.findByAtivoTrueOrderByNome());
    }

    @Transactional
    public CategoriaDTO.Response criar(CategoriaDTO.Request req) {
        if (repo.existsByNomeIgnoreCase(req.nome())) {
            throw new RegraNegocioException("Já existe uma categoria chamada \"" + req.nome() + "\".");
        }
        return mapper.paraResponse(repo.save(mapper.paraEntidade(req)));
    }

    @Transactional
    public CategoriaDTO.Response atualizar(Integer id, CategoriaDTO.Request req) {
        var categoria = buscar(id);
        if (repo.existsByNomeIgnoreCaseAndIdNot(req.nome(), id)) {
            throw new RegraNegocioException("Já existe uma categoria chamada \"" + req.nome() + "\".");
        }
        mapper.atualizar(req, categoria);
        return mapper.paraResponse(categoria);
    }

    /** RN: registros com histórico não são excluídos, apenas inativados. */
    @Transactional
    public void inativar(Integer id) {
        buscar(id).setAtivo(false);
    }

    private Categoria buscar(Integer id) {
        return repo.findById(id).orElseThrow(() -> new RecursoNaoEncontradoException("Categoria", id));
    }
}
