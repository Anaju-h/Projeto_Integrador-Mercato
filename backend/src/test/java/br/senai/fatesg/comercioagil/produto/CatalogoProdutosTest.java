package br.senai.fatesg.comercioagil.produto;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import br.senai.fatesg.comercioagil.comum.evento.DadosAlteradosEvent;

class CatalogoProdutosTest {

    record Entrada(Integer getId, String getDescricao, String getCodigo) implements ProdutoRepository.EntradaCatalogo {}

    private ProdutoRepository repo;
    private CatalogoProdutos catalogo;

    @BeforeEach
    void preparar() {
        repo = mock(ProdutoRepository.class);
        when(repo.carregarCatalogoAtivo()).thenReturn(List.of(
            new Entrada(1, "Queijo Canastra meia-cura 500 g", "1001"),
            new Entrada(2, "Queijo do Serro curado 500 g", "1002"),
            new Entrada(3, "Café especial em grãos 250 g", "1101"),
            new Entrada(4, "Azeite extravirgem português 500 ml", "1201"),
            new Entrada(5, "Pão italiano de fermentação natural", "1603")));
        catalogo = new CatalogoProdutos(repo);
    }

    @Test
    void listaEmOrdemAlfabeticaPeloPercursoEmOrdem() {
        assertEquals(List.of(4, 3, 5, 1, 2), catalogo.idsEmOrdem());
    }

    @Test
    void achaPorQualquerPalavraDoNomeSemAcento() {
        assertEquals(List.of(1), catalogo.buscarIds("canastra"));
        assertEquals(List.of(3), catalogo.buscarIds("cafe"));
        assertEquals(List.of(1, 2), catalogo.buscarIds("que"));
    }

    @Test
    void variasPalavrasCruzamOsResultados() {
        assertEquals(List.of(2), catalogo.buscarIds("queijo serro"));
        assertEquals(List.of(), catalogo.buscarIds("queijo azeite"));
    }

    @Test
    void achaPeloCodigo() {
        assertEquals(List.of(3), catalogo.buscarIds("1101"));
    }

    @Test
    void recarregaSoQuandoProdutoMuda() {
        catalogo.idsEmOrdem();
        catalogo.invalidar(new DadosAlteradosEvent(DadosAlteradosEvent.Origem.VENDA));
        catalogo.idsEmOrdem();
        verify(repo, times(1)).carregarCatalogoAtivo();
        catalogo.invalidar(new DadosAlteradosEvent(DadosAlteradosEvent.Origem.PRODUTO));
        catalogo.idsEmOrdem();
        verify(repo, times(2)).carregarCatalogoAtivo();
    }

    @Test
    void estatisticasMostramArvoreBalanceada() {
        var e = catalogo.estatisticas();
        assertEquals(5, e.produtos());
        assertEquals(e.alturaMinimaPorNome(), e.alturaPorNome());
    }
}
