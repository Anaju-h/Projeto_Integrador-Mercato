const hex = (cx, cy, r) => Array.from({ length: 6 }, (_, k) => {
  const a = (Math.PI / 3) * k + Math.PI / 6;
  return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
}).join(' ');

/** Favo de três hexágonos (posições no viewBox 0–100). */
const FAVO = [[39.2, 42.5], [60.8, 42.5], [50, 61.2]];

/**
 * Selo do Mercato: o favo de mel (três hexágonos) dentro de um selo redondo com aro em cobre.
 * - padrão (fundos claros): selo verde-garrafa com o favo em creme, rosé e mel
 * - `claro` (fundos escuros, como o login): selo branco com o favo em verde, vinho e mel
 */
export function Selo({ tamanho = 46, claro = false }) {
  const cores = claro ? ['#1F3D36', '#4A1823', '#D9A632'] : ['#F8F6F1', '#E3B7C0', '#D9A632'];
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 100 100" aria-hidden="true" className="flex-none">
      {claro ? (
        <>
          <circle cx="50" cy="50" r="45" fill="#FFFFFF" stroke="#1F3D36" strokeWidth="4" />
          <circle cx="50" cy="50" r="38.5" fill="none" stroke="#C98B55" strokeWidth="1.3" />
        </>
      ) : (
        <>
          <circle cx="50" cy="50" r="48" fill="#1F3D36" />
          <circle cx="50" cy="50" r="41.5" fill="none" stroke="#C98B55" strokeWidth="1.6" />
        </>
      )}
      {FAVO.map(([x, y], i) => <polygon key={i} points={hex(x, y, 11.6)} fill={cores[i]} />)}
    </svg>
  );
}

/** Logotipo completo: selo + "Mercato" em Lora + descritor. `claro` para fundos escuros. */
export default function Logo({ tamanho = 21, claro = false, descritor = true }) {
  return (
    <div className="flex items-center gap-3">
      <Selo tamanho={Math.round(tamanho * 2.2)} claro={claro} />
      <div className="leading-none">
        <span className={`block font-titulo font-semibold tracking-[-0.01em] ${claro ? 'text-white' : 'text-tinta'}`} style={{ fontSize: tamanho }}>
          Mercato
        </span>
        {descritor && (
          <span className={`mt-1.5 block font-semibold tracking-[0.14em] ${claro ? 'text-white/70' : 'text-apoio'}`} style={{ fontSize: Math.max(9, tamanho * 0.45) }}>
            EMPÓRIO &amp; MERCEARIA
          </span>
        )}
      </div>
    </div>
  );
}
