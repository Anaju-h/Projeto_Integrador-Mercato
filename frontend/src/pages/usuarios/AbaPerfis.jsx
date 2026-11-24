import { Check, Minus } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import { PERFIS, PERMISSOES } from './perfis.js';

/** Quadro (somente leitura) do que cada perfil pode fazer. */
export default function AbaPerfis() {
  const Marca = ({ pode }) => (pode
    ? <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sucesso-suave text-sucesso" aria-label="Permitido"><Check size={14} strokeWidth={2.6} /></span>
    : <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EFEBE3] text-apoio-claro" aria-label="Não permitido"><Minus size={14} /></span>);

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {Object.entries(PERFIS).map(([chave, p]) => (
          <div key={chave} className="card flex flex-col gap-2">
            <Badge tom={p.tom}>{p.rotulo}</Badge>
            <p className="text-sm text-apoio">{p.descricao}</p>
          </div>
        ))}
      </div>

      <section className="card p-0">
        <div className="border-b border-borda px-5 py-4">
          <h2 className="text-lg">O que cada perfil pode fazer</h2>
          <p className="mt-0.5 text-xs text-apoio">Definido pelo sistema. A API bloqueia o que o perfil não pode, mesmo que alguém tente acessar pelo endereço.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="tabela">
            <thead>
              <tr>
                <th>Permissão</th>
                <th className="w-36 text-center">Administrador</th>
                <th className="w-36 text-center">Operador</th>
              </tr>
            </thead>
            <tbody>
              {PERMISSOES.map((g) => [
                <tr key={g.grupo} className="hover:bg-transparent">
                  <td colSpan={3} className="bg-fundo/70 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-vinho">{g.grupo}</td>
                </tr>,
                ...g.itens.map(([rotulo, admin, operador]) => (
                  <tr key={rotulo}>
                    <td className="whitespace-normal">{rotulo}</td>
                    <td className="text-center"><Marca pode={admin} /></td>
                    <td className="text-center"><Marca pode={operador} /></td>
                  </tr>
                )),
              ])}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
