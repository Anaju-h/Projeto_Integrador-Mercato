/** Grupo de opções em formato de pílula (filtros de período, situação etc.). */
export default function Chips({ opcoes, valor, onChange }) {
  return (
    <div className="flex flex-wrap gap-2" role="group">
      {opcoes.map((o) => {
        const ativo = o.valor === valor;
        return (
          <button
            key={o.valor}
            type="button"
            aria-pressed={ativo}
            onClick={() => onChange(o.valor)}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium ${ativo ? 'border-marinho bg-marinho text-white' : 'border-slate-300 bg-white text-marinho hover:bg-fundo'}`}
          >
            {o.rotulo}
          </button>
        );
      })}
    </div>
  );
}
