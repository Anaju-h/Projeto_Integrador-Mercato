import { useState } from 'react';

/**
 * Gráfico de barras interativo (SVG, sem biblioteca).
 * - pontos: [{ rotulo, valor, rotuloCompleto? }]; linha: série opcional (média móvel), mesmo tamanho
 *   (rotulo curto vai no eixo; rotuloCompleto, se houver, é lido pelo leitor de tela)
 * - detalhe(i): conteúdo do cartão mostrado ao passar o mouse / focar a barra
 * - onSelecionar(i): clique na barra
 * Acessível: cada barra é um botão (Tab navega, Enter seleciona).
 */
export default function GraficoBarras({ pontos, linha, detalhe, onSelecionar, formatarEixo = (v) => v, altura = 196, rotuloAcessivel }) {
  const [ativo, setAtivo] = useState(null);
  const L = 660;
  const base = altura - 30;
  const max = Math.max(...pontos.map((p) => p.valor), ...(linha || []).filter((v) => v != null)) * 1.12 || 1;
  const passo = (L - 44) / pontos.length;
  const larg = Math.min(54, passo * 0.62);
  const x = (i) => 14 + i * passo + (passo - larg) / 2;
  const y = (v) => base - (v / max) * (base - 12);
  const eixo = [0.25, 0.5, 0.75, 1].map((f) => max * f / 1.12);
  // Mostra um rótulo a cada N barras, com N calculado para os textos nunca se encostarem.
  // Conta a partir da última barra, para o dia mais recente sempre aparecer.
  const largRotulo = Math.max(...pontos.map((p) => String(p.rotulo).length)) * 7 + 12;
  const cada = Math.max(1, Math.ceil(largRotulo / passo));
  const mostrarRotulo = (i) => (pontos.length - 1 - i) % cada === 0;
  // Primeiro e último rótulos encostam na borda em vez de serem cortados
  const ancora = (i) => {
    const centro = x(i) + larg / 2;
    if (centro - largRotulo / 2 < 0) return { x: Math.max(centro - larg / 2, 2), textAnchor: 'start' };
    if (centro + largRotulo / 2 > L) return { x: centro + larg / 2, textAnchor: 'end' };
    return { x: centro, textAnchor: 'middle' };
  };
  const pts = (linha || []).map((v, i) => (v == null ? null : `${x(i) + larg / 2},${y(v)}`)).filter(Boolean).join(' ');
  const ultimo = pontos.length - 1;

  return (
    <div className="relative" onMouseLeave={() => setAtivo(null)}>
      <svg viewBox={`0 0 ${L} ${altura}`} className="h-auto w-full" role="img" aria-label={rotuloAcessivel}>
        <defs>
          <linearGradient id="gb-base" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D6E3DE" /><stop offset="1" stopColor="#EBF1EE" /></linearGradient>
          <linearGradient id="gb-ativo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1F3D36" /><stop offset="1" stopColor="#2E5A50" /></linearGradient>
          <linearGradient id="gb-hoje" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B5CEC6" /><stop offset="1" stopColor="#D6E3DE" /></linearGradient>
        </defs>
        {eixo.map((v) => (
          <g key={v}>
            <line x1="10" x2={L - 30} y1={y(v)} y2={y(v)} stroke="#EFEBE3" />
            <text x={L - 4} y={y(v) + 4} textAnchor="end" fontSize="10.5" fill="#9AA39E">{formatarEixo(v)}</text>
          </g>
        ))}
        {ativo != null && <line x1={x(ativo) + larg / 2} x2={x(ativo) + larg / 2} y1="10" y2={base} stroke="#1F3D36" strokeDasharray="3 3" opacity=".35" />}
        {pontos.map((p, i) => (
          <g key={p.rotulo + i}>
            <rect
              x={x(i)} y={y(p.valor)} width={larg} height={Math.max(base - y(p.valor), 2)} rx={Math.min(10, larg / 3)}
              fill={ativo === i ? 'url(#gb-ativo)' : i === ultimo ? 'url(#gb-hoje)' : 'url(#gb-base)'}
              style={{ transition: 'y .35s ease, height .35s ease, fill .15s' }}
            />
            {mostrarRotulo(i) && (
              <text {...ancora(i)} y={altura - 9} fontSize="12" fill={ativo === i ? '#1C2B27' : '#7B8882'} fontWeight={ativo === i ? 600 : 400}>
                {p.rotulo}
              </text>
            )}
          </g>
        ))}
        {pts && <polyline points={pts} fill="none" stroke="#4A1823" strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round" />}
        {ativo != null && linha?.[ativo] != null && <circle cx={x(ativo) + larg / 2} cy={y(linha[ativo])} r="4.5" fill="#fff" stroke="#4A1823" strokeWidth="2" />}
      </svg>

      {/* Áreas de interação (uma por barra) */}
      <div className="absolute inset-0 flex" style={{ paddingLeft: `${(14 / L) * 100}%`, paddingRight: `${(30 / L) * 100}%` }}>
        {pontos.map((p, i) => (
          <button
            key={p.rotulo + i}
            type="button"
            className="h-full flex-1 rounded-md focus-visible:bg-garrafa/5"
            aria-label={`${p.rotuloCompleto ?? p.rotulo}: ${p.valorTexto ?? p.valor}`}
            onMouseEnter={() => setAtivo(i)}
            onFocus={() => setAtivo(i)}
            onBlur={() => setAtivo(null)}
            onClick={() => onSelecionar?.(i)}
          />
        ))}
      </div>

      {/* Cartão de detalhe: abre ao lado da barra, sem cobrir as vizinhas */}
      {ativo != null && detalhe && (
        <div
          className="pointer-events-none absolute z-10 w-[200px] animate-surgir rounded-xl bg-tinta px-3.5 py-3 text-xs text-white shadow-[0_12px_28px_rgba(28,43,39,.22)]"
          style={{
            top: `${(y(pontos[ativo].valor) / altura) * 100}%`,
            ...(x(ativo) > L / 2
              ? { right: `${((L - x(ativo) + 10) / L) * 100}%` }
              : { left: `${((x(ativo) + larg + 10) / L) * 100}%` }),
          }}
        >
          {detalhe(ativo)}
        </div>
      )}
    </div>
  );
}
