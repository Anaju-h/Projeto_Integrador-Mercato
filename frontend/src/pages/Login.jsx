import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import Logo from '../components/ui/Logo.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { USAR_MOCK } from '../services/api.js';

export default function Login() {
  const { usuario, entrar } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to="/" replace />;

  const enviar = async (e) => {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      await entrar(email, senha);
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      <section className="hidden w-[40%] flex-col justify-between bg-marinho p-14 lg:flex">
        <Logo escuro subtitulo tamanho={28} />
        <div className="max-w-sm">
          <h1 className="font-titulo text-4xl font-bold leading-tight text-white">Gestão inteligente para o seu negócio.</h1>
          <p className="mt-4 text-cyan-100/80">Vendas, estoque, clientes, fornecedores e despesas num só lugar, com alertas que explicam o porquê.</p>
        </div>
        <p className="text-xs text-cyan-100/50">Projeto Integrador 2026-2 · Engenharia de Software · SENAI FATESG</p>
      </section>
      <section className="flex flex-1 items-center justify-center bg-white p-6">
        <form onSubmit={enviar} className="flex w-full max-w-sm flex-col gap-5" noValidate>
          <div>
            <h2 className="font-titulo text-3xl font-bold">Entrar</h2>
            <p className="mt-1 text-apoio">Acesse com seu usuário. O que você vê depende do seu perfil.</p>
          </div>
          <div>
            <label htmlFor="email" className="rotulo">E-mail</label>
            <div className="relative">
              <Mail size={18} className="absolute left-3 top-3 text-apoio" />
              <input id="email" type="email" autoComplete="username" required className="campo pl-10" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>
          <div>
            <label htmlFor="senha" className="rotulo">Senha</label>
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-3 text-apoio" />
              <input id="senha" type="password" autoComplete="current-password" required className="campo pl-10" value={senha} onChange={(e) => setSenha(e.target.value)} />
            </div>
          </div>
          {erro && <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-erro">{erro}</p>}
          <button type="submit" className="btn-escuro py-3" disabled={enviando}>{enviando ? 'Entrando…' : <>Entrar <ArrowRight size={18} /></>}</button>
          <p className="rounded bg-fundo p-3 text-xs text-apoio">Senhas armazenadas com hash seguro. Seus dados são tratados conforme a LGPD.</p>
          {USAR_MOCK && (
            <div className="rounded border border-dashed border-slate-300 p-3 text-xs text-apoio">
              <p className="font-semibold text-marinho">Modo de demonstração (sem back-end)</p>
              <p>Administrador: admin@comercioagil.com.br · admin123</p>
              <p>Operador: operador@comercioagil.com.br · operador123</p>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
