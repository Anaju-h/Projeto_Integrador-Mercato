import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import Campo from '../../components/ui/Campo.jsx';
import Gaveta from '../../components/ui/Gaveta.jsx';
import MensagemErro from '../../components/ui/MensagemErro.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useAviso } from '../../contexts/AvisoContext.jsx';
import { api } from '../../services/api.js';
import {
  cpfValido, emailValido, mascaraCpf, mascaraTelefone, somenteDigitos,
} from '../../utils/formatadores.js';

const VAZIO = { nome: '', cpf: '', telefone: '', email: '', consentimento: false };

/** Cadastro e edição de cliente (POST /clientes · PUT /clientes/{id}). Dados pessoais seguem a LGPD. */
export default function FormularioCliente({ aberto, cliente, onFechar, onSalvo }) {
  const avisar = useAviso();
  const { ehAdmin } = useAuth();
  const [form, setForm] = useState(VAZIO);
  const [alterados, setAlterados] = useState({});
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);
  const editando = Boolean(cliente?.id);

  useEffect(() => {
    if (!aberto) return;
    setErros({});
    setErroGeral('');
    setAlterados({});
    setForm(cliente ? {
      nome: cliente.nome ?? '',
      cpf: '',
      telefone: ehAdmin ? mascaraTelefone(cliente.telefone) : '',
      email: ehAdmin ? cliente.email ?? '' : '',
      consentimento: Boolean(cliente.consentimento),
    } : VAZIO);
  }, [aberto, cliente, ehAdmin]);

  const alterar = (campo, valor) => {
    setAlterados((a) => ({ ...a, [campo]: true }));
    setForm((f) => ({ ...f, [campo]: valor }));
  };
  const mudar = (campo, mascara) => (e) => alterar(campo, mascara ? mascara(e.target.value) : e.target.value);

  const salvar = async (e) => {
    e.preventDefault();
    const enviarCpf = !editando || alterados.cpf;
    const enviarTelefone = !editando || alterados.telefone;
    const enviarEmail = !editando || alterados.email;
    const encontrados = {};
    if (form.nome.trim().length < 3) encontrados.nome = 'Informe o nome (mínimo 3 letras).';
    if (enviarCpf && form.cpf && !cpfValido(form.cpf)) encontrados.cpf = 'CPF inválido.';
    const tel = somenteDigitos(form.telefone);
    if (enviarTelefone && tel && (tel.length < 10 || tel.length > 11)) encontrados.telefone = 'Informe o telefone com DDD e 10 ou 11 dígitos.';
    if (enviarEmail && form.email && !emailValido(form.email)) encontrados.email = 'E-mail inválido.';
    setErros(encontrados);
    if (Object.keys(encontrados).length) return;

    const corpo = {
      nome: form.nome.trim(),
      consentimento: form.consentimento,
    };
    // Na edição, o CPF só vai se foi redigitado (a API devolve o CPF mascarado e mantém o atual).
    if (enviarCpf) corpo.cpf = somenteDigitos(form.cpf) || null;
    if (enviarTelefone) corpo.telefone = tel || null;
    if (enviarEmail) corpo.email = form.email.trim() || null;

    setSalvando(true);
    setErroGeral('');
    try {
      const salvo = editando ? await api.put(`/clientes/${cliente.id}`, corpo) : await api.post('/clientes', corpo);
      avisar(editando ? 'Cliente atualizado' : 'Cliente cadastrado', { detalhe: corpo.nome });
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
      titulo={editando ? 'Editar cliente' : 'Novo cliente'}
      subtitulo={editando ? cliente.nome : 'Só o nome é obrigatório'}
      rodape={(
        <div className="flex gap-2">
          <button type="submit" form="form-cliente" className="btn flex-1" disabled={salvando}>{salvando ? 'Salvando…' : editando ? 'Salvar alterações' : 'Cadastrar cliente'}</button>
          <button type="button" className="btn-contorno" onClick={onFechar}>Cancelar</button>
        </div>
      )}
    >
      <form id="form-cliente" onSubmit={salvar} noValidate className="flex flex-col gap-4">
        <MensagemErro>{erroGeral}</MensagemErro>
        <Campo id="cli-nome" rotulo="Nome completo" obrigatorio erro={erros.nome} value={form.nome} onChange={mudar('nome')} maxLength={100} autoComplete="off" />
        <div>
          <Campo id="cli-cpf" rotulo="CPF" erro={erros.cpf}
            dica={alterados.cpf && !form.cpf && cliente?.cpf ? 'O CPF será removido ao salvar.' : 'Opcional. Guardado criptografado.'}
            value={form.cpf} inputMode="numeric"
            placeholder={alterados.cpf ? '000.000.000-00' : cliente?.cpf || '000.000.000-00'}
            onChange={mudar('cpf', mascaraCpf)} />
          {cliente?.cpf && !(alterados.cpf && !form.cpf) && (
            <button type="button" className="mt-1 text-xs font-medium text-apoio underline" onClick={() => alterar('cpf', '')}>Remover CPF</button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Campo id="cli-telefone" rotulo="Telefone / WhatsApp" erro={erros.telefone} value={form.telefone}
            dica={!ehAdmin && editando && !alterados.telefone && cliente?.telefone ? 'Protegido (LGPD). Digite só para trocar.' : undefined}
            onChange={mudar('telefone', mascaraTelefone)} inputMode="tel"
            placeholder={ehAdmin || alterados.telefone ? '(62) 99999-0000' : cliente?.telefone || '(62) 99999-0000'} />
          <Campo id="cli-email" rotulo="E-mail" erro={erros.email} type="email" value={form.email}
            dica={!ehAdmin && editando && !alterados.email && cliente?.email ? 'Protegido (LGPD). Digite só para trocar.' : undefined}
            onChange={mudar('email')} maxLength={150}
            placeholder={!ehAdmin && !alterados.email ? cliente?.email || '' : ''} />
        </div>
        <label htmlFor="cli-consentimento" className={`flex cursor-pointer gap-3 rounded-[12px] border p-3.5 transition ${form.consentimento ? 'border-garrafa bg-garrafa-suave/60' : 'border-borda-forte'}`}>
          <input id="cli-consentimento" type="checkbox" className="mt-0.5" checked={form.consentimento}
            onChange={(e) => setForm((f) => ({ ...f, consentimento: e.target.checked }))} />
          <span>
            <span className="flex items-center gap-1.5 text-[13.5px] font-semibold"><ShieldCheck size={15} className="text-garrafa" />Aceita receber contato</span>
            <span className="mt-0.5 block text-xs text-apoio">O cliente autorizou o uso do telefone e e-mail para avisos e promoções (LGPD). Pode ser retirado a qualquer momento.</span>
          </span>
        </label>
      </form>
    </Gaveta>
  );
}
