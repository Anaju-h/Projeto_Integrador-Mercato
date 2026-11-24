/** Controle segmentado (período, filtros, alternâncias). */
export default function Chips({ opcoes, valor, onChange, rotulo }) {
  return (
    <div className="inline-flex gap-0.5 rounded-[11px] bg-[#ECE8DF] p-[3px]" role="group" aria-label={rotulo}>
      {opcoes.map((o) => {
        const ativo = o.valor === valor;
        return (
          <button
            key={o.valor}
            type="button"
            aria-pressed={ativo}
            onClick={() => onChange(o.valor)}
            className={`inline-flex items-center gap-1.5 rounded-[9px] px-3.5 py-1.5 text-[12.5px] transition ${ativo ? 'bg-white font-semibold text-tinta shadow-[0_1px_3px_rgba(40,30,20,.1)]' : 'font-medium text-apoio hover:text-tinta'}`}
          >
            {o.icone && <o.icone size={13} />}
            {o.rotulo}
          </button>
        );
      })}
    </div>
  );
}
