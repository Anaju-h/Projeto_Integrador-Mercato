import { useEffect, useState } from 'react';
import Campo from '../../components/ui/Campo.jsx';
import Gaveta from '../../components/ui/Gaveta.jsx';
import MensagemErro from '../../components/ui/MensagemErro.jsx';
import { useAviso } from '../../contexts/AvisoContext.jsx';
import { api } from '../../services/api.js';
import {
  cnpjValido, emailValido, mascaraCnpj, mascaraTelefone, somenteDigitos,
} from '../../utils/formatadores.js';

const VAZIO = { razaoSocial: '', cnpj: '', contato: '', telefone: '', email: '' };

/** Cadastro e edição de fornecedor (POST /fornecedores · PUT /fornecedores/{id}). */
export default function FormularioFornecedor({ aberto, fornecedor, onFechar, onSalvo }) {
  const avisar = useAviso();
  const [form, setForm] = useState(VAZIO);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);
  const editando = Boolean(fornecedor?.id);

  useEffect(() => {
    if (!aberto) return;
    setErros({});
    setErroGeral('');
    setForm(fornecedor ? {
      razaoSocial: fornecedor.razaoSocial ?? '',
      cnpj: mascaraCnpj(fornecedor.cnpj),
      contato: fornecedor.contato ?? '',
      telefone: mascaraTelefone(fornecedor.telefone),
      email: fornecedor.email ?? '',
    } : VAZIO);
  }, [aberto, fornecedor]);

  const mudar = (campo, mascara) => (e) => setForm((f) => ({ ...f, [campo]: mascara ? mascara(e.target.value) : e.target.value }));

  const salvar = async (e) => {
    e.preventDefault();
    const encontrados = {};
    if (form.razaoSocial.trim().length < 3) encontrados.razaoSocial = 'Informe a razão social ou nome do fornecedor.';
    if (!somenteDigitos(form.cnpj)) encontrados.cnpj = 'Informe o CNPJ.';
    else if (somenteDigitos(form.cnpj) !== fornecedor?.cnpj && !cnpjValido(form.cnpj)) encontrados.cnpj = 'CNPJ inválido. Confira os números.';
    const tel = somenteDigitos(form.telefone);
    if (tel && (tel.length < 10 || tel.length > 11)) encontrados.telefone = 'Telefone com DDD: 10 ou 11 dígitos.';
    if (form.email && !emailValido(form.email)) encontrados.email = 'E-mail inválido.';
    setErros(encontrados);
    if (Object.keys(encontrados).length) return;

    const corpo = {
      razaoSocial: form.razaoSocial.trim(),
      cnpj: somenteDigitos(form.cnpj),
      contato: form.contato.trim() || null,
      telefone: tel || null,
      email: form.email.trim() || null,
    };
    setSalvando(true);
    setErroGeral('');
    try {
      const salvo = editando ? await api.put(`/fornecedores/${fornecedor.id}`, corpo) : await api.post('/fornecedores', corpo);
      avisar(editando ? 'Fornecedor atualizado' : 'Fornecedor cadastrado', { detalhe: corpo.razaoSocial });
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
      titulo={editando ? 'Editar fornecedor' : 'Novo fornecedor'}
      subtitulo={editando ? fornecedor.razaoSocial : 'Quem abastece as prateleiras'}
      rodape={(
        <div className="flex gap-2">
          <button type="submit" form="form-fornecedor" className="btn flex-1" disabled={salvando}>{salvando ? 'Salvando…' : editando ? 'Salvar alterações' : 'Cadastrar fornecedor'}</button>
          <button type="button" className="btn-contorno" onClick={onFechar}>Cancelar</button>
        </div>
      )}
    >
      <form id="form-fornecedor" onSubmit={salvar} noValidate className="flex flex-col gap-4">
        <MensagemErro>{erroGeral}</MensagemErro>
        <Campo id="for-razao" rotulo="Razão social" obrigatorio erro={erros.razaoSocial} value={form.razaoSocial} onChange={mudar('razaoSocial')} maxLength={150} placeholder="Ex.: Laticínios Serra da Canastra Ltda." autoComplete="off" />
        <Campo id="for-cnpj" rotulo="CNPJ" obrigatorio erro={erros.cnpj} value={form.cnpj} onChange={mudar('cnpj', mascaraCnpj)} inputMode="numeric" placeholder="00.000.000/0000-00" />
        <p className="eyebrow mt-1">Contato</p>
        <Campo id="for-contato" rotulo="Pessoa de contato" erro={erros.contato} value={form.contato} onChange={mudar('contato')} maxLength={100} placeholder="Ex.: Paulo (vendas)" />
        <div className="grid grid-cols-2 gap-3">
          <Campo id="for-telefone" rotulo="Telefone / WhatsApp" erro={erros.telefone} value={form.telefone} onChange={mudar('telefone', mascaraTelefone)} inputMode="tel" placeholder="(62) 3333-0000" />
          <Campo id="for-email" rotulo="E-mail" erro={erros.email} type="email" value={form.email} onChange={mudar('email')} maxLength={150} />
        </div>
      </form>
    </Gaveta>
  );
}
