/**
 * Card de indicador. variante: 'padrao' | 'escuro' (destaque principal) | 'perigo' (atenção).
 */
const ESTILOS = {
  padrao: 'border-borda bg-white',
  escuro: 'border-marinho bg-marinho text-white',
  perigo: 'border-red-200 bg-red-50 text-red-900',
};

export default function Kpi({ rotulo, valor, detalhe, icone: Icone, variante = 'padrao', corDetalhe }) {
  const escuro = variante === 'escuro';
  return (
    <div className={`flex flex-col gap-1.5 rounded-card border p-5 ${ESTILOS[variante]}`}>
      <span className={`flex items-center gap-2 text-sm font-medium ${escuro ? 'text-cyan-100/80' : variante === 'perigo' ? '' : 'text-apoio'}`}>
        {Icone && <Icone size={16} />}{rotulo}
      </span>
      <span className="font-titulo text-[26px] font-bold leading-tight">{valor}</span>
      {detalhe && (
        <span className={`text-xs font-semibold ${corDetalhe || (escuro ? 'text-green-300' : variante === 'perigo' ? '' : 'text-apoio')}`}>
          {detalhe}
        </span>
      )}
    </div>
  );
}
