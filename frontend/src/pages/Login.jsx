import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ArrowRight, BarChart3, Eye, EyeOff, Lock, Mail, ShoppingCart, Sparkles } from 'lucide-react';
import Logo from '../components/ui/Logo.jsx';
import MensagemErro from '../components/ui/MensagemErro.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { USAR_MOCK } from '../services/api.js';

const DESTAQUES = [
  { icone: ShoppingCart, texto: 'Vendas com baixa de estoque automática', tom: 'bg-petroleo-suave text-petroleo' },
  { icone: BarChart3, texto: 'Painel com faturamento e mais vendidos', tom: 'bg-marinho-suave text-marinho' },
  { icone: Sparkles, texto: 'Recomendações com dados, regra e resultado', tom: 'bg-mel-suave text-mel-icone' },
];

/** Padrão de colmeia bem suave ao fundo do painel de boas-vindas. */
function Colmeia() {
  const hex = (cx, cy) => Array.from({ length: 6 }, (_, k) => {
    const a = (Math.PI / 3) * k + Math.PI / 6;
    return `${(cx + 26 * Math.cos(a)).toFixed(1)},${(cy + 26 * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  const celulas = [];
  for (let i = 0; i < 8; i += 1) {
    for (let j = 0; j < 19; j += 1) {
      const destaque = i === 3 && j === 6;
      celulas.push(<polygon key={`${i}-${j}`} points={hex(40 + i * 58 + (j % 2 ? 29 : 0), 40 + j * 50)} fill={destaque ? '#F5C518' : '#0E7490'} opacity={destaque ? 1 : 0.045} />);
    }
  }
  return <svg width="520" height="980" className="pointer-events-none absolute -top-8 left-[250px]" aria-hidden="true">{celulas}</svg>;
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
      <section className="relative hidden w-[600px] flex-none flex-col justify-between overflow-hidden rounded-[24px] border border-borda bg-white p-11 lg:flex">
        <Colmeia />
        <div className="relative"><Logo tamanho={22} /></div>
        <div className="relative max-w-[380px]">
          <p className="eyebrow">Gestão inteligente</p>
          <h1 className="text-[38px] leading-[1.15]">Seu negócio organizado, com alertas que explicam o porquê.</h1>
          <ul className="mt-6 flex flex-col gap-3">
            {DESTAQUES.map(({ icone: Icone, texto, tom }) => (
              <li key={texto} className="flex items-center gap-3 text-[#3E5663]">
                <span className={`flex h-[34px] w-[34px] items-center justify-center rounded-[10px] ${tom}`}><Icone size={17} /></span>
                {texto}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-apoio-claro">Projeto Integrador 2026-2 · Engenharia de Software · SENAI FATESG</p>
      </section>

      <section className="flex flex-1 items-center justify-center">
        <form onSubmit={enviar} className="flex w-full max-w-[400px] animate-surgir flex-col gap-[18px]" noValidate>
          <div className="mb-2 lg:hidden"><Logo /></div>
          <div>
            <h2 className="text-[28px]">Bem-vindo(a) de volta</h2>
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
