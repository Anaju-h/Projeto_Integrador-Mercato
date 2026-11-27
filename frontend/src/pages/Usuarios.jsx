import { useSearchParams } from 'react-router-dom';
import { ShieldCheck, SlidersHorizontal, Users } from 'lucide-react';
import CabecalhoPagina from '../components/ui/CabecalhoPagina.jsx';
import Chips from '../components/ui/Chips.jsx';
import AbaPerfis from './usuarios/AbaPerfis.jsx';
import AbaRegras from './usuarios/AbaRegras.jsx';
import AbaUsuarios from './usuarios/AbaUsuarios.jsx';

const ABAS = [
  { valor: 'usuarios', rotulo: 'Usuários', icone: Users, subtitulo: 'Quem acessa o sistema e com qual perfil.' },
  { valor: 'perfis', rotulo: 'Perfis e permissões', icone: ShieldCheck, subtitulo: 'O que o administrador e o operador podem fazer.' },
  { valor: 'regras', rotulo: 'Regras e limites', icone: SlidersHorizontal, subtitulo: 'Os limites dos alertas e o desconto máximo do caixa.' },
];

export default function Usuarios() {
  const [params, setParams] = useSearchParams();
  const aba = ABAS.find((a) => a.valor === params.get('aba')) || ABAS[0];

  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina eyebrow="Administração" titulo="Usuários e perfis" subtitulo={aba.subtitulo} />
      <div>
        <Chips rotulo="Seções" valor={aba.valor} onChange={(v) => setParams(v === 'usuarios' ? {} : { aba: v }, { replace: true })} opcoes={ABAS} />
      </div>
      {aba.valor === 'usuarios' && <AbaUsuarios />}
      {aba.valor === 'perfis' && <AbaPerfis />}
      {aba.valor === 'regras' && <AbaRegras />}
    </div>
  );
}
