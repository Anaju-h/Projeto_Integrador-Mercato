/**
 * Marca do Mercato: selo redondo verde-garrafa com o "M" em Lora, aro em cobre e um
 * ponto mel (o toque de empório). Desenhado para continuar legível em tamanhos
 * pequenos (menu, aba do navegador). `claro` inverte as cores para fundos escuros.
 */
export function Selo({ tamanho = 44, claro = false }) {
  const fundo = claro ? '#F8F6F1' : '#1F3D36';
  const letra = claro ? '#1F3D36' : '#F8F6F1';
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 100 100" aria-hidden="true" className="flex-none">
      <circle cx="50" cy="50" r="48" fill={fundo} />
      <circle cx="50" cy="50" r="41.5" fill="none" stroke="#C98B55" strokeWidth="1.6" />
      <text x="50" y="66" textAnchor="middle" fontFamily="Lora, Georgia, serif" fontWeight="600" fontSize="48" fill={letra}>M</text>
      <circle cx="50" cy="79" r="2.6" fill="#D9A632" />
    </svg>
  );
}

/** Logotipo completo: selo + "Mercato" em Lora + descritor. `claro` para fundos escuros. */
export default function Logo({ tamanho = 20, claro = false, descritor = true }) {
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
