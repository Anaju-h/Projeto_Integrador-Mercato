import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ArrowRight, BarChart3, Eye, EyeOff, Lock, Mail, Package, Sparkles } from 'lucide-react';
import Logo from '../components/ui/Logo.jsx';
import MensagemErro from '../components/ui/MensagemErro.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { USAR_MOCK } from '../services/api.js';

const DESTAQUES = [
  { icone: Package, texto: 'Estoque de queijos, cafés, azeites e vinhos sempre em dia' },
  { icone: BarChart3, texto: 'Painel com faturamento e os mais vendidos' },
  { icone: Sparkles, texto: 'Alertas que explicam o porquê' },
];

/** Padrão de colmeia em traço, bem suave, no painel de boas-vindas. */
function Colmeia() {
  const hex = (cx, cy) => Array.from({ length: 6 }, (_, k) => {
    const a = (Math.PI / 3) * k + Math.PI / 6;
    return `${(cx + 25 * Math.cos(a)).toFixed(1)},${(cy + 25 * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  const celulas = [];
  for (let i = 0; i < 9; i += 1) {
    for (let j = 0; j < 20; j += 1) {
      celulas.push(<polygon key={`${i}-${j}`} points={hex(40 + i * 58 + (j % 2 ? 29 : 0), 40 + j * 50)} fill="none" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.09" />);
    }
  }
  return <svg width="560" height="1020" className="pointer-events-none absolute -top-8 left-[230px]" aria-hidden="true">{celulas}</svg>;
}

export default function Login() {
  const { usuario, entrar } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [verSenha, setVerSenha] = useState(false);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to="/" replace />;

  const enviar = async (e) => {
    e.preventDefault();
    setErro('');
    if (!email || !senha) { setErro('Preencha e-mail e senha.'); return; }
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
    <div className="flex min-h-screen gap-4 p-4">
      <section className="relative hidden w-[620px] flex-none flex-col justify-between overflow-hidden rounded-[24px] bg-garrafa p-12 text-white lg:flex">
        <Colmeia />
        <div className="relative"><Logo tamanho={22} claro /></div>
        <div className="relative max-w-[400px]">
          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-vinho-claro">Empório &amp; mercearia</p>
          <h1 className="text-[40px] leading-[1.15] text-white">O balcão organizado, do queijo ao café.</h1>
          <ul className="mt-7 flex flex-col gap-3">
            {DESTAQUES.map(({ icone: Icone, texto }) => (
              <li key={texto} className="flex items-center gap-3 text-white/85">
                <span className="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-[10px] border border-white/15 bg-white/10"><Icone size={17} /></span>
                {texto}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-white/55">Projeto Integrador 2026-2 · Engenharia de Software · SENAI FATESG</p>
      </section>

      <section className="flex flex-1 items-center justify-center">
        <form onSubmit={enviar} className="flex w-full max-w-[400px] animate-surgir flex-col gap-[18px]" noValidate>
          <div className="mb-2 lg:hidden"><Logo tamanho={18} /></div>
          <div>
            <h2 className="text-[32px]">Bem-vindo(a) de volta</h2>
            <p className="mt-1.5 text-apoio">Entre com seu e-mail e senha.</p>
          </div>
          <div>
            <label htmlFor="email" className="rotulo">E-mail</label>
            <div className="relative">
              <Mail size={17} className="pointer-events-none absolute left-3.5 top-[13px] text-apoio-claro" />
              <input id="email" type="email" autoComplete="username" className="campo pl-10" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>
          <div>
            <label htmlFor="senha" className="rotulo">Senha</label>
            <div className="relative">
              <Lock size={17} className="pointer-events-none absolute left-3.5 top-[13px] text-apoio-claro" />
              <input id="senha" type={verSenha ? 'text' : 'password'} autoComplete="current-password" className="campo pl-10 pr-11" value={senha} onChange={(e) => setSenha(e.target.value)} />
              <button type="button" onClick={() => setVerSenha((v) => !v)} aria-label={verSenha ? 'Esconder senha' : 'Mostrar senha'} className="absolute right-2 top-[7px] rounded-lg p-1.5 text-apoio-claro hover:text-tinta">
                {verSenha ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
          <MensagemErro>{erro}</MensagemErro>
          <button type="submit" className="btn h-[46px] text-sm" disabled={enviando}>
            {enviando ? 'Entrando…' : <>Entrar <ArrowRight size={17} /></>}
          </button>
          <p className="flex items-center gap-2 text-xs text-apoio-claro"><Lock size={14} />Senhas com hash seguro · dados protegidos conforme a LGPD</p>
          {USAR_MOCK && (
            <div className="rounded-[12px] border border-dashed border-borda-forte p-3 text-xs text-apoio">
              <p className="mb-1 font-semibold text-tinta">Modo de demonstração (sem back-end)</p>
              <p>Administrador: admin@comercioagil.com.br · admin123</p>
              <p>Operador: operador@comercioagil.com.br · operador123</p>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
