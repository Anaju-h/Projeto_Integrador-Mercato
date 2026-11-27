import { useEffect, useState } from 'react';
import Campo from '../../components/ui/Campo.jsx';
import Gaveta from '../../components/ui/Gaveta.jsx';
import MensagemErro from '../../components/ui/MensagemErro.jsx';
import { useAviso } from '../../contexts/AvisoContext.jsx';
import { api } from '../../services/api.js';
import { iso } from '../../utils/periodo.js';
import Seletor from '../../components/ui/Seletor.jsx';
import CampoData from '../../components/ui/CampoData.jsx';

const vazio = () => ({ descricao: '', valor: '', data: iso(new Date()), categoriaId: '', fornecedorId: '' });

/** Lançamento e edição de despesa (POST /despesas · PUT /despesas/{id}). */
export default function FormularioDespesa({ aberto, despesa, categorias, fornecedores, onFechar, onSalvo }) {
  const avisar = useAviso();
  const [form, setForm] = useState(vazio);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);
  const editando = Boolean(despesa?.id);
  const hoje = iso(new Date());
  const categoriaHistorica = despesa?.categoriaId && !categorias.some((c) => c.id === despesa.categoriaId);
  const fornecedorHistorico = despesa?.fornecedorId && !fornecedores.some((f) => f.id === despesa.fornecedorId);

  useEffect(() => {
    if (!aberto) return;
    setErros({});
    setErroGeral('');
    setForm(despesa ? {
      descricao: despesa.descricao ?? '',
      valor: despesa.valor ?? '',
      data: despesa.data?.slice(0, 10) ?? hoje,
      categoriaId: despesa.categoriaId ? String(despesa.categoriaId) : '',
      fornecedorId: despesa.fornecedorId ? String(despesa.fornecedorId) : '',
    } : vazio());
  }, [aberto, despesa, hoje]);

  const mudar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  const salvar = async (e) => {
    e.preventDefault();
    const encontrados = {};
    if (form.descricao.trim().length < 3) encontrados.descricao = 'Descreva a despesa.';
    if (form.valor === '' || Number(form.valor) <= 0) encontrados.valor = 'O valor deve ser maior que zero.';
    if (!form.data) encontrados.data = 'Informe a data.';
    else if (form.data > hoje) encontrados.data = 'A data não pode ser no futuro.';
    if (!form.categoriaId) encontrados.categoriaId = 'Escolha uma categoria.';
    setErros(encontrados);
    if (Object.keys(encontrados).length) return;

    const corpo = {
      descricao: form.descricao.trim(),
      valor: Number(form.valor),
      data: form.data,
      categoriaId: Number(form.categoriaId),
      fornecedorId: form.fornecedorId ? Number(form.fornecedorId) : null,
    };
    setSalvando(true);
    setErroGeral('');
    try {
      const salvo = editando ? await api.put(`/despesas/${despesa.id}`, corpo) : await api.post('/despesas', corpo);
      avisar(editando ? 'Despesa atualizada' : 'Despesa lançada', { detalhe: corpo.descricao });
      onSalvo(salvo, corpo);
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
      titulo={editando ? 'Editar despesa' : 'Nova despesa'}
      subtitulo={editando ? despesa.descricao : 'Contas, compras e gastos do empório'}
      rodape={(
        <div className="flex gap-2">
          <button type="submit" form="form-despesa" className="btn flex-1" disabled={salvando}>{salvando ? 'Salvando…' : editando ? 'Salvar alterações' : 'Lançar despesa'}</button>
          <button type="button" className="btn-contorno" onClick={onFechar}>Cancelar</button>
        </div>
      )}
    >
      <form id="form-despesa" onSubmit={salvar} noValidate className="flex flex-col gap-4">
        <MensagemErro>{erroGeral}</MensagemErro>
        <Campo id="des-descricao" rotulo="Descrição" obrigatorio erro={erros.descricao} value={form.descricao} onChange={mudar('descricao')} maxLength={150} placeholder="Ex.: Conta de energia de novembro" autoComplete="off" />
        <div className="grid grid-cols-2 gap-3">
          <Campo id="des-valor" rotulo="Valor (R$)" obrigatorio erro={erros.valor} type="number" inputMode="decimal" min="0.01" step="0.01" value={form.valor} onChange={mudar('valor')} />
          <Campo id="des-data" rotulo="Data" obrigatorio erro={erros.data}>
            <CampoData id="des-data" valor={form.data} max={hoje} erro={erros.data} onChange={(v) => setForm((f) => ({ ...f, data: v }))} />
          </Campo>
        </div>
        <Campo id="des-categoria" rotulo="Categoria" obrigatorio erro={erros.categoriaId}>
          <Seletor id="des-categoria" valor={form.categoriaId} erro={erros.categoriaId} onChange={(v) => setForm((f) => ({ ...f, categoriaId: v }))}
            opcoes={[
              ...(categoriaHistorica ? [{ valor: String(despesa.categoriaId), rotulo: `${despesa.categoria} (inativa)` }] : []),
              ...categorias.map((c) => ({ valor: String(c.id), rotulo: c.nome })),
            ]} vazio="Nenhuma categoria cadastrada" />
        </Campo>
        <Campo id="des-fornecedor" rotulo="Fornecedor" erro={erros.fornecedorId} dica="Opcional. Use para compras de mercadoria.">
          <Seletor id="des-fornecedor" valor={form.fornecedorId} desabilitado={!fornecedores.length && !fornecedorHistorico} onChange={(v) => setForm((f) => ({ ...f, fornecedorId: v }))}
            opcoes={[
              { valor: '', rotulo: 'Nenhum' },
              ...(fornecedorHistorico ? [{ valor: String(despesa.fornecedorId), rotulo: `${despesa.fornecedor} (inativo)` }] : []),
              ...fornecedores.map((f) => ({ valor: String(f.id), rotulo: f.razaoSocial })),
            ]} />
        </Campo>
      </form>
    </Gaveta>
  );
}
