/** Símbolo (colmeia) + nome. `escuro` para fundos escuros. */
export default function Logo({ escuro = false, tamanho = 20, subtitulo = false }) {
  const c1 = escuro ? '#FFFFFF' : '#083344';
  const c2 = escuro ? '#22B8CF' : '#0E7490';
  const hex = (cx, cy) => Array.from({ length: 6 }, (_, k) => {
    const a = (Math.PI / 3) * k + Math.PI / 6;
    return `${(cx + 9.5 * Math.cos(a)).toFixed(2)},${(cy + 9.5 * Math.sin(a)).toFixed(2)}`;
  }).join(' ');
  return (
    <div className="flex items-center gap-2">
      <svg height={tamanho * 1.35} viewBox="5 4 38 36" aria-hidden="true">
        <polygon points={hex(15, 15)} fill={c1} />
        <polygon points={hex(33, 15)} fill={c2} />
        <polygon points={hex(24, 30.5)} fill="#FACC15" />
      </svg>
      <div className="flex flex-col leading-none">
        <span className="font-titulo" style={{ fontSize: tamanho, color: c1 }}>
          Comércio <b style={{ color: escuro ? '#FACC15' : '#0E7490' }}>Ágil</b>
        </span>
        {subtitulo && (
          <span className={`mt-1 text-[10px] font-semibold tracking-[.18em] ${escuro ? 'text-cyan-100/70' : 'text-apoio'}`}>
            GESTÃO INTELIGENTE
          </span>
        )}
      </div>
    </div>
  );
}
