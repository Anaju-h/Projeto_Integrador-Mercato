package br.senai.fatesg.comercioagil.categoria;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper
public interface CategoriaMapper {
    CategoriaDTO.Response paraResponse(Categoria categoria);

    List<CategoriaDTO.Response> paraResponse(List<Categoria> categorias);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "ativo", ignore = true)
    Categoria paraEntidade(CategoriaDTO.Request request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "ativo", ignore = true)
    void atualizar(CategoriaDTO.Request request, @MappingTarget Categoria categoria);
}
