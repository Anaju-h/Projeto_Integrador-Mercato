import { useId } from 'react';

const hex = (cx, cy, r) => Array.from({ length: 6 }, (_, k) => {
  const a = (Math.PI / 3) * k + Math.PI / 6;
  return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
}).join(' ');

/** Selo redondo do empório: anel com o nome e a colmeia (verde, vinho e mel) no centro. */
export function Selo({ tamanho = 40, claro = false }) {
  const id = useId().replace(/:/g, '');
  const cor = claro ? '#FFFFFF' : '#1F3D36';
  const vinho = claro ? '#E3B7C0' : '#4A1823';
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 100 100" aria-hidden="true" className="flex-none">
      <defs><path id={`selo-${id}`} d="M50,50 m-35,0 a35,35 0 1,1 70,0 a35,35 0 1,1 -70,0" /></defs>
      <circle cx="50" cy="50" r="47" fill="none" stroke={cor} strokeWidth="2.6" />
      <circle cx="50" cy="50" r="25" fill="none" stroke={cor} strokeWidth="1" />
      <text fontFamily="Inter, sans-serif" fontWeight="600" fontSize="8.4" fill={cor}>
        <textPath href={`#selo-${id}`} textLength="216" lengthAdjust="spacing">COMÉRCIO ÁGIL · EMPÓRIO · DESDE 2026 ·</textPath>
      </text>
      <polygon points={hex(43, 44, 7)} fill={cor} />
      <polygon points={hex(57, 44, 7)} fill={vinho} />
      <polygon points={hex(50, 56, 7)} fill="#D9A632" />
    </svg>
  );
}

/** Símbolo simplificado (só a colmeia), para tamanhos pequenos como favicon. */
export function Colmeia({ tamanho = 24 }) {
  return (
    <svg height={tamanho} viewBox="5 4 38 36" aria-hidden="true">
      <polygon points={hex(15, 15, 9.5)} fill="#1F3D36" />
      <polygon points={hex(33, 15, 9.5)} fill="#4A1823" />
      <polygon points={hex(24, 30.5, 9.5)} fill="#D9A632" />
    </svg>
  );
}

/** Logotipo completo: selo + nome em Lora + descritor. `claro` para fundos escuros. */
export default function Logo({ tamanho = 17, claro = false, descritor = true }) {
  return (
    <div className="flex items-center gap-2.5">
      <Selo tamanho={tamanho * 2.2} claro={claro} />
      <div className="leading-none">
        <span className={`font-titulo font-semibold tracking-[-0.01em] ${claro ? 'text-white' : 'text-tinta'}`} style={{ fontSize: tamanho }}>
          Comércio Ágil
        </span>
        {descritor && (
          <span className={`mt-1.5 block text-[8px] font-semibold tracking-[0.22em] ${claro ? 'text-white/70' : 'text-apoio-claro'}`}>
            EMPÓRIO &amp; MERCEARIA
          </span>
        )}
      </div>
    </div>
  );
}
