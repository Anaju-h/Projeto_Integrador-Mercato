/** Símbolo (colmeia) + nome. `escuro` para fundos escuros. */
const hex = (cx, cy) => Array.from({ length: 6 }, (_, k) => {
  const a = (Math.PI / 3) * k + Math.PI / 6;
  return `${(cx + 9.5 * Math.cos(a)).toFixed(2)},${(cy + 9.5 * Math.sin(a)).toFixed(2)}`;
}).join(' ');

export default function Logo({ escuro = false, tamanho = 17, subtitulo = true }) {
  const [c1, c2, nome, destaque, sub] = escuro
    ? ['#FFFFFF', '#7DD3E0', '#FFFFFF', '#F5C518', '#9FC3CE']
    : ['#0B3443', '#0E7490', '#0B2530', '#0E7490', '#7A8E98'];
  return (
    <div className="flex items-center gap-2.5">
      <svg height={tamanho * 1.6} viewBox="5 4 38 36" aria-hidden="true">
        <polygon points={hex(15, 15)} fill={c1} />
        <polygon points={hex(33, 15)} fill={c2} />
        <polygon points={hex(24, 30.5)} fill="#F5C518" />
      </svg>
      <div className="leading-none">
        <span className="font-titulo tracking-[-0.02em]" style={{ fontSize: tamanho, color: nome }}>
          Comércio <b style={{ color: destaque }}>Ágil</b>
        </span>
        {subtitulo && (
          <span className="mt-1 block text-[8.5px] font-semibold tracking-[0.2em]" style={{ color: sub }}>
            GESTÃO INTELIGENTE
          </span>
        )}
      </div>
    </div>
  );
}
