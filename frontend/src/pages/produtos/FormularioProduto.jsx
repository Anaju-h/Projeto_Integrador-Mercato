import { useEffect, useState } from 'react';
import Campo from '../../components/ui/Campo.jsx';
import Chips from '../../components/ui/Chips.jsx';
import Gaveta from '../../components/ui/Gaveta.jsx';
import MensagemErro from '../../components/ui/MensagemErro.jsx';
import { useAviso } from '../../contexts/AvisoContext.jsx';
import { api } from '../../services/api.js';

const VAZIO = { codigo: '', descricao: '', tipo: 'FISICO', categoriaId: '', fornecedorId: '', precoVenda: '', precoCusto: '', estoqueMinimo: '0' };

/** Validação no front (a API valida de novo). Retorna { campo: mensagem }. */
function validar(f) {
  const e = {};
  if (!f.codigo.trim()) e.codigo = 'Informe o código.';
  else if (f.codigo.length > 20) e.codigo = 'Use até 20 caracteres.';
  if (!f.descricao.trim()) e.descricao = 'Informe a descrição.';
  if (!f.categoriaId) e.categoriaId = 'Escolha uma categoria.';
  if (f.precoVenda === '') e.precoVenda = 'Informe o preço de venda.';
  else if (Number(f.precoVenda) < 0) e.precoVenda = 'O preço não pode ser negativo.';
  if (f.precoCusto !== '' && Number(f.precoCusto) < 0) e.precoCusto = 'O custo não pode ser negativo.';
  if (f.tipo === 'FISICO' && (f.estoqueMinimo === '' || Number(f.estoqueMinimo) < 0 || !Number.isInteger(Number(f.estoqueMinimo)))) {
    e.estoqueMinimo = 'Use um número inteiro, zero ou maior.';
  }
  return e;
}

/** Cadastro e edição de produto/serviço (POST /produtos · PUT /produtos/{id}). */
export default function FormularioProduto({ aberto, produto, categorias, fornecedores, onFechar, onSalvo }) {
  const avisar = useAviso();
  const [form, setForm] = useState(VAZIO);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);
  const editando = Boolean(produto?.id);

  useEffect(() => {
    if (!aberto) return;
    setErros({});
    setErroGeral('');
    setForm(produto ? {
      codigo: produto.codigo ?? '',
      descricao: produto.descricao ?? '',
      tipo: produto.tipo ?? 'FISICO',
      categoriaId: produto.categoriaId ? String(produto.categoriaId) : '',
      fornecedorId: produto.fornecedorId ? String(produto.fornecedorId) : '',
      precoVenda: produto.precoVenda ?? '',
      precoCusto: produto.precoCusto ?? '',
      estoqueMinimo: String(produto.estoqueMinimo ?? 0),
    } : VAZIO);
  }, [aberto, produto]);

  const mudar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  const salvar = async (e) => {
    e.preventDefault();
    const encontrados = validar(form);
    setErros(encontrados);
    if (Object.keys(encontrados).length) return;
    const corpo = {
      codigo: form.codigo.trim(),
      descricao: form.descricao.trim(),
      tipo: form.tipo,
      categoriaId: Number(form.categoriaId),
      fornecedorId: form.fornecedorId ? Number(form.fornecedorId) : null,
      precoVenda: Number(form.precoVenda),
      precoCusto: form.precoCusto === '' ? 0 : Number(form.precoCusto),
      estoqueMinimo: form.tipo === 'SERVICO' ? 0 : Number(form.estoqueMinimo),
    };
    setSalvando(true);
    setErroGeral('');
    try {
      const salvo = editando ? await api.put(`/produtos/${produto.id}`, corpo) : await api.post('/produtos', corpo);
      avisar(editando ? 'Produto atualizado' : 'Produto cadastrado', { detalhe: corpo.descricao });
      onSalvo(salvo);
    } catch (err) {
      setErros(err.campos || {});
      setErroGeral(err.message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Gaveta
      aberta={aberto}
      onFechar={onFechar}
      titulo={editando ? 'Editar produto' : 'Novo produto'}
      subtitulo={editando ? `Código ${produto.codigo}` : 'Produto de prateleira ou serviço'}
      rodape={(
        <div className="flex gap-2">
          <button type="submit" form="form-produto" className="btn flex-1" disabled={salvando}>{salvando ? 'Salvando…' : editando ? 'Salvar alterações' : 'Cadastrar produto'}</button>
          <button type="button" className="btn-contorno" onClick={onFechar}>Cancelar</button>
        </div>
      )}
    >
      <form id="form-produto" onSubmit={salvar} noValidate className="flex flex-col gap-4">
        <MensagemErro>{erroGeral}</MensagemErro>
        <div>
          <span className="rotulo">Tipo</span>
          <Chips rotulo="Tipo" valor={form.tipo} onChange={(tipo) => setForm((f) => ({ ...f, tipo }))}
            opcoes={[{ valor: 'FISICO', rotulo: 'Produto (tem estoque)' }, { valor: 'SERVICO', rotulo: 'Serviço' }]} />
          {erros.tipo && <p className="mt-1 text-sm text-erro">{erros.tipo}</p>}
        </div>
        <div className="grid grid-cols-[120px_1fr] gap-3">
          <Campo id="codigo" rotulo="Código" obrigatorio erro={erros.codigo} value={form.codigo} onChange={mudar('codigo')} maxLength={20} autoComplete="off" />
          <Campo id="descricao" rotulo="Descrição" obrigatorio erro={erros.descricao} value={form.descricao} onChange={mudar('descricao')} maxLength={120} placeholder="Ex.: Queijo Canastra meia-cura (kg)" />
        </div>
        <Campo id="categoria" rotulo="Categoria" obrigatorio erro={erros.categoriaId}>
          <select id="categoria" className={`campo ${erros.categoriaId ? 'border-erro' : ''}`} value={form.categoriaId} onChange={mudar('categoriaId')} aria-invalid={Boolean(erros.categoriaId)}>
            <option value="">Selecione…</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </Campo>
        {form.tipo === 'FISICO' && (
          <Campo id="fornecedor" rotulo="Fornecedor principal" erro={erros.fornecedorId} dica={fornecedores.length ? 'Opcional' : 'Nenhum fornecedor cadastrado ainda'}>
            <select id="fornecedor" className="campo" value={form.fornecedorId} onChange={mudar('fornecedorId')} disabled={!fornecedores.length}>
              <option value="">Nenhum</option>
              {fornecedores.map((f) => <option key={f.id} value={f.id}>{f.razaoSocial}</option>)}
            </select>
          </Campo>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Campo id="precoVenda" rotulo="Preço de venda (R$)" obrigatorio erro={erros.precoVenda} type="number" inputMode="decimal" min="0" step="0.01" value={form.precoVenda} onChange={mudar('precoVenda')} />
          <Campo id="precoCusto" rotulo="Preço de custo (R$)" erro={erros.precoCusto} dica="Usado no valor do estoque" type="number" inputMode="decimal" min="0" step="0.01" value={form.precoCusto} onChange={mudar('precoCusto')} />
        </div>
        {form.tipo === 'FISICO' && (
          <Campo id="estoqueMinimo" rotulo="Estoque mínimo" obrigatorio erro={erros.estoqueMinimo} dica="Abaixo disso, o sistema avisa para repor" type="number" inputMode="numeric" min="0" step="1" value={form.estoqueMinimo} onChange={mudar('estoqueMinimo')} />
        )}
        {!editando && form.tipo === 'FISICO' && (
          <p className="rounded-[12px] bg-fundo p-3 text-xs text-apoio">O estoque começa em zero. Depois de cadastrar, use <b className="text-tinta">Movimentar estoque</b> para registrar a primeira entrada.</p>
        )}
      </form>
    </Gaveta>
  );
}
