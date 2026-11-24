import { useEffect, useState } from 'react';
import { Check, Copy, Eye, EyeOff, KeyRound, WandSparkles } from 'lucide-react';
import Campo from '../../components/ui/Campo.jsx';
import Gaveta from '../../components/ui/Gaveta.jsx';
import MensagemErro from '../../components/ui/MensagemErro.jsx';
import { useAviso } from '../../contexts/AvisoContext.jsx';
import { api } from '../../services/api.js';
import { emailValido } from '../../utils/formatadores.js';
import { PERFIS } from './perfis.js';

/** Senha provisória legível (sem 0/O, 1/l), com letras e números. */
export function gerarSenha(tamanho = 10) {
  const letras = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ';
  const numeros = '23456789';
  const todos = letras + numeros;
  const v = crypto.getRandomValues(new Uint32Array(tamanho));
  const s = Array.from(v, (n) => todos[n % todos.length]);
  s[0] = letras[v[0] % letras.length];
  s[tamanho - 1] = numeros[v[tamanho - 1] % numeros.length];
  return s.join('');
}

/** Regra de senha (a API valida de novo): 8+ caracteres, com letra e número. */
export function problemaSenha(s) {
  if (!s) return 'Informe a senha.';
  if (s.length < 8) return 'Use pelo menos 8 caracteres.';
  if (!/[A-Za-z]/.test(s) || !/\d/.test(s)) return 'Use letras e números.';
  return '';
}

/** Campo de senha com mostrar/ocultar, gerar e copiar. */
export function CampoSenha({ id, rotulo = 'Senha provisória', valor, onChange, erro }) {
  const [visivel, setVisivel] = useState(false);
  const [copiada, setCopiada] = useState(false);
  const gerar = () => { onChange(gerarSenha()); setVisivel(true); };
  const copiar = async () => {
    try { await navigator.clipboard.writeText(valor); setCopiada(true); setTimeout(() => setCopiada(false), 1500); } catch { /* sem permissão de área de transferência */ }
  };
  const botao = 'rounded-lg p-1.5 text-apoio hover:bg-fundo hover:text-tinta';
  return (
    <Campo id={id} rotulo={rotulo} obrigatorio erro={erro} dica="Mínimo de 8 caracteres, com letras e números. Passe para a pessoa pessoalmente.">
      <div className="relative">
        <input id={id} className={`campo pr-[108px] font-mono ${erro ? 'border-erro' : ''}`} type={visivel ? 'text' : 'password'} autoComplete="new-password"
          value={valor} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(erro)} />
        <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 gap-0.5">
          <button type="button" className={botao} onClick={() => setVisivel((v) => !v)} aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'} title={visivel ? 'Ocultar' : 'Mostrar'}>{visivel ? <EyeOff size={15} /> : <Eye size={15} />}</button>
          <button type="button" className={botao} onClick={gerar} aria-label="Gerar senha" title="Gerar senha"><WandSparkles size={15} /></button>
          <button type="button" className={botao} onClick={copiar} disabled={!valor} aria-label="Copiar senha" title="Copiar">{copiada ? <Check size={15} className="text-sucesso" /> : <Copy size={15} />}</button>
        </div>
      </div>
    </Campo>
  );
}

const VAZIO = { nome: '', email: '', perfil: 'OPERADOR', senha: '' };

/** Cadastro e edição de usuário (POST /usuarios · PUT /usuarios/{id}). */
export default function FormularioUsuario({ aberto, usuario, ehVoceMesmo, onFechar, onSalvo }) {
  const avisar = useAviso();
  const [form, setForm] = useState(VAZIO);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);
  const editando = Boolean(usuario?.id);

  useEffect(() => {
    if (!aberto) return;
    setErros({});
    setErroGeral('');
    setForm(usuario ? { nome: usuario.nome, email: usuario.email, perfil: usuario.perfil, senha: '' } : VAZIO);
  }, [aberto, usuario]);

  const salvar = async (e) => {
    e.preventDefault();
    const encontrados = {};
    if (form.nome.trim().length < 3) encontrados.nome = 'Informe o nome.';
    if (!emailValido(form.email)) encontrados.email = 'E-mail inválido.';
    if (!editando) { const p = problemaSenha(form.senha); if (p) encontrados.senha = p; }
    setErros(encontrados);
    if (Object.keys(encontrados).length) return;

    const corpo = { nome: form.nome.trim(), email: form.email.trim().toLowerCase(), perfil: form.perfil };
    if (!editando) corpo.senha = form.senha;
    setSalvando(true);
    setErroGeral('');
    try {
      const salvo = editando ? await api.put(`/usuarios/${usuario.id}`, corpo) : await api.post('/usuarios', corpo);
      avisar(editando ? 'Usuário atualizado' : 'Usuário criado', { detalhe: editando ? corpo.nome : `Passe a senha provisória para ${corpo.nome.split(' ')[0]}.` });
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
      titulo={editando ? 'Editar usuário' : 'Novo usuário'}
      subtitulo={editando ? usuario.email : 'Acesso de quem trabalha no empório'}
      rodape={(
        <div className="flex gap-2">
          <button type="submit" form="form-usuario" className="btn flex-1" disabled={salvando}>{salvando ? 'Salvando…' : editando ? 'Salvar alterações' : 'Criar usuário'}</button>
          <button type="button" className="btn-contorno" onClick={onFechar}>Cancelar</button>
        </div>
      )}
    >
      <form id="form-usuario" onSubmit={salvar} noValidate className="flex flex-col gap-4">
        <MensagemErro>{erroGeral}</MensagemErro>
        <Campo id="usu-nome" rotulo="Nome" obrigatorio erro={erros.nome} value={form.nome} onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))} maxLength={100} autoComplete="off" />
        <Campo id="usu-email" rotulo="E-mail (login)" obrigatorio erro={erros.email} type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} maxLength={150} autoComplete="off" />

        <fieldset>
          <legend className="rotulo">Perfil</legend>
          <div className="flex flex-col gap-2">
            {Object.entries(PERFIS).map(([valor, p]) => {
              const marcado = form.perfil === valor;
              const bloqueado = ehVoceMesmo && valor !== 'ADMINISTRADOR';
              return (
                <label key={valor} className={`flex gap-3 rounded-[12px] border p-3.5 transition ${marcado ? 'border-garrafa bg-garrafa-suave/60' : 'border-borda-forte'} ${bloqueado ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
                  <input type="radio" name="perfil" value={valor} checked={marcado} disabled={bloqueado} onChange={() => setForm((f) => ({ ...f, perfil: valor }))} className="mt-0.5 h-4 w-4 flex-none accent-[#1F3D36]" />
                  <span>
                    <span className="block text-[13.5px] font-semibold">{p.rotulo}</span>
                    <span className="mt-0.5 block text-xs text-apoio">{p.descricao}</span>
                  </span>
                </label>
              );
            })}
          </div>
          {ehVoceMesmo && <p className="mt-1.5 text-xs text-apoio-claro">Você não pode tirar o seu próprio acesso de administrador.</p>}
        </fieldset>

        {!editando && <CampoSenha id="usu-senha" valor={form.senha} onChange={(senha) => setForm((f) => ({ ...f, senha }))} erro={erros.senha} />}
        {editando && (
          <p className="flex items-center gap-2 rounded-[12px] bg-fundo p-3 text-xs text-apoio"><KeyRound size={15} className="flex-none" />Para trocar a senha, use <b className="text-tinta">Redefinir senha</b> no menu do usuário.</p>
        )}
      </form>
    </Gaveta>
  );
}

/** Redefinição de senha por um administrador (PATCH /usuarios/{id}/senha). */
export function RedefinirSenha({ usuario, onFechar }) {
  const avisar = useAviso();
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => { if (usuario) { setSenha(gerarSenha()); setErro(''); setErroGeral(''); } }, [usuario]);

  const salvar = async (e) => {
    e.preventDefault();
    const p = problemaSenha(senha);
    setErro(p);
    if (p) return;
    setSalvando(true);
    setErroGeral('');
    try {
      await api.patch(`/usuarios/${usuario.id}/senha`, { senha });
      avisar('Senha redefinida', { detalhe: `Passe a nova senha para ${usuario.nome.split(' ')[0]}.` });
      onFechar();
    } catch (err) {
      setErro(err.campos?.senha || '');
      setErroGeral(err.message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Gaveta
      aberta={Boolean(usuario)}
      onFechar={onFechar}
      titulo="Redefinir senha"
      subtitulo={usuario?.nome}
      rodape={(
        <div className="flex gap-2">
          <button type="submit" form="form-senha" className="btn flex-1" disabled={salvando}>{salvando ? 'Salvando…' : 'Redefinir senha'}</button>
          <button type="button" className="btn-contorno" onClick={onFechar}>Cancelar</button>
        </div>
      )}
    >
      <form id="form-senha" onSubmit={salvar} noValidate className="flex flex-col gap-4">
        <MensagemErro>{erroGeral}</MensagemErro>
        <p className="text-sm text-apoio">Já geramos uma senha nova. Copie e passe para a pessoa pessoalmente. A senha atual deixa de funcionar na hora.</p>
        <CampoSenha id="nova-senha" rotulo="Nova senha provisória" valor={senha} onChange={setSenha} erro={erro} />
      </form>
    </Gaveta>
  );
}
