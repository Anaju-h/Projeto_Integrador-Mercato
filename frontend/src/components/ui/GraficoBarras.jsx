/**
 * Gráfico de barras em SVG (sem biblioteca externa).
 * `destaque`: índice da barra pintada de outra cor (ex.: hoje). `linha`: série opcional (ex.: média móvel).
 */
export default function GraficoBarras({ valores, rotulos, linha, altura = 200, rotuloAcessivel }) {
  const largura = 640;
  const base = altura - 28;
  const max = Math.max(...valores, ...(linha || []).filter(Boolean)) * 1.1 || 1;
  const passo = (largura - 40) / valores.length;
  const larguraBarra = Math.min(48, passo * 0.55);
  const x = (i) => 20 + i * passo + (passo - larguraBarra) / 2;
  const y = (v) => base - (v / max) * (base - 10);
  const pontos = (linha || [])
    .map((v, i) => (v == null ? null : `${x(i) + larguraBarra / 2},${y(v)}`))
    .filter(Boolean)
    .join(' ');

  return (
    <svg viewBox={`0 0 ${largura} ${altura}`} className="h-auto w-full" role="img" aria-label={rotuloAcessivel}>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <line key={f} x1="10" x2={largura - 10} y1={base - f * (base - 10)} y2={base - f * (base - 10)} stroke="#EDF2F5" />
      ))}
      {valores.map((v, i) => (
        <g key={rotulos[i]}>
          <rect x={x(i)} y={y(v)} width={larguraBarra} height={base - y(v)} rx="7" fill="#0E7490" />
          <text x={x(i) + larguraBarra / 2} y={altura - 8} textAnchor="middle" fontSize="12" fill="#475569">{rotulos[i]}</text>
        </g>
      ))}
      {pontos && <polyline points={pontos} fill="none" stroke="#083344" strokeWidth="2.5" strokeDasharray="6 4" />}
    </svg>
  );
}
