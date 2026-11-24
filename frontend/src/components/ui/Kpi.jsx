import { Link } from 'react-router-dom';
import { useContagem } from '../../hooks.js';

/** Tons da pastilha do ícone. */
const TONS = {
  petroleo: 'bg-petroleo-suave text-petroleo',
  marinho: 'bg-marinho-suave text-marinho',
  perigo: 'bg-erro-suave text-erro',
  aviso: 'bg-aviso-suave text-aviso',
};

/**
 * Card de indicador: ícone em pastilha, número que "conta" ao carregar, selo de variação
 *. Com `para`, o card inteiro vira link para o detalhe.
 */
export default function Kpi({ rotulo, valor, formatar = (v) => v, icone: Icone, tom = 'petroleo', selo, detalhe, para }) {
  const animado = useContagem(typeof valor === 'number' ? valor : 0);
  const exibido = typeof valor === 'number' ? formatar(animado) : valor;
  const conteudo = (
    <>
      <div className="flex items-center justify-between text-[13px] font-medium text-apoio">
        {rotulo}
        {Icone && <span className={`flex h-[34px] w-[34px] items-center justify-center rounded-[10px] ${TONS[tom]}`}><Icone size={17} /></span>}
      </div>
      <span className="font-titulo text-[25px] font-semibold tabular-nums tracking-[-0.02em]">{exibido}</span>
      <div className="flex items-center gap-2">
        {selo}
        {detalhe && <span className="truncate text-xs text-apoio-claro">{detalhe}</span>}
      </div>
    </>
  );
  const classe = 'card relative flex flex-col gap-2.5';
  return para
    ? <Link to={para} className={`${classe} card-interativo`}>{conteudo}</Link>
    : <div className={classe}>{conteudo}</div>;
}
