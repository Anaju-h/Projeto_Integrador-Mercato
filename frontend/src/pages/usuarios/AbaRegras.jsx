import { useEffect, useMemo, useState } from 'react';
import { BadgePercent, RotateCcw, Save } from 'lucide-react';
import EstadoVazio from '../../components/ui/EstadoVazio.jsx';
import MensagemErro from '../../components/ui/MensagemErro.jsx';
import { useAlertas } from '../../contexts/AlertasContext.jsx';
import { useAviso } from '../../contexts/AvisoContext.jsx';
import { useApi } from '../../hooks.js';
import { api } from '../../services/api.js';
import { tipoAlerta } from '../../utils/alertas.js';

/**
 * Limites das regras dos alertas (tabela `parametro`). Cada campo tem unidade, faixa
 * permitida e uma frase que mostra, com o valor digitado, como a regra vai funcionar.
 * O limite de desconto do operador não é um alerta: usa o cobre em vez do mel.
 */
const GRUPOS = [
  {
    tipo: 'RISCO_RUPTURA',
    campos: [
      { chave: 'MEDIA_MOVEL_DIAS', rotulo: 'Dias usados na média de vendas', unidade: 'dias', min: 3, max: 60 },
      { chave: 'RUPTURA_DIAS_LIMITE', rotulo: 'Avisar quando o estoque durar menos de', unidade: 'dias', min: 1, max: 30 },
    ],
    frase: (v) => `O sistema calcula quanto cada produto vende por dia nos últimos ${v.MEDIA_MOVEL_DIAS} dias e avisa quando o estoque não dura ${v.RUPTURA_DIAS_LIMITE} dias.`,
  },
  {
    tipo: 'REPOSICAO',
    campos: [{ chave: 'REPOSICAO_DIAS_COBERTURA', rotulo: 'A compra sugerida deve cobrir', unidade: 'dias', min: 1, max: 90 }],
    frase: (v) => `Quando um produto chega ao estoque mínimo, a sugestão de compra cobre ${v.REPOSICAO_DIAS_COBERTURA} dias de vendas.`,
  },
  {
    tipo: 'DESPESA_FORA_PADRAO',
    campos: [
      { chave: 'DESPESA_MESES_MEDIA', rotulo: 'Meses usados na média', unidade: 'meses', min: 1, max: 12 },
      { chave: 'DESPESA_LIMITE_PERCENTUAL', rotulo: 'Avisar quando passar da média em', unidade: '%', min: 5, max: 200 },
    ],
    frase: (v) => `Uma categoria de despesa é sinalizada quando o mês passa ${v.DESPESA_LIMITE_PERCENTUAL}% da média dos ${v.DESPESA_MESES_MEDIA} meses anteriores.`,
  },
  {
    tipo: 'CURVA_ABC',
    campos: [
      { chave: 'ABC_LIMITE_A', rotulo: 'Classe A até', unidade: '% acumulado', min: 50, max: 90 },
      { chave: 'ABC_LIMITE_B', rotulo: 'Classe B até', unidade: '% acumulado', min: 60, max: 99 },
    ],
    frase: (v) => `Classe A: produtos que somam até ${v.ABC_LIMITE_A}% do faturamento. B: até ${v.ABC_LIMITE_B}%. C: o restante.`,
  },
  {
    rotulo: 'Desconto no caixa',
    icone: BadgePercent,
    campos: [{ chave: 'DESCONTO_LIMITE_OPERADOR', rotulo: 'O operador pode dar até', unidade: '% do subtotal', min: 0, max: 100 }],
    frase: (v) => (v.DESCONTO_LIMITE_OPERADOR === '0'
      ? 'O operador não pode dar desconto. Só o administrador concede descontos na venda.'
      : `Na Nova venda, o operador pode dar até ${v.DESCONTO_LIMITE_OPERADOR}% de desconto sobre o subtotal. Acima disso, só o administrador. O administrador não tem limite.`),
  },
];
const CAMPOS = GRUPOS.flatMap((g) => g.campos);

export default function AbaRegras() {
  const avisar = useAviso();
  const alertas = useAlertas();
  const parametros = useApi('/parametros');
  const [valores, setValores] = useState({});
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);

  const originais = useMemo(() => Object.fromEntries((parametros.dados || []).map((p) => [p.chave, String(Number(p.valor))])), [parametros.dados]);
  useEffect(() => { setValores(originais); setErros({}); }, [originais]);

  const alterados = CAMPOS.filter((c) => valores[c.chave] !== originais[c.chave]);

  const salvar = async () => {
    const encontrados = {};
    CAMPOS.forEach((c) => {
      const v = Number(valores[c.chave]);
      if (valores[c.chave] === '' || Number.isNaN(v)) encontrados[c.chave] = 'Informe um número.';
      else if (!Number.isInteger(v) || v < c.min || v > c.max) encontrados[c.chave] = `Use um número inteiro entre ${c.min} e ${c.max}.`;
    });
    if (!encontrados.ABC_LIMITE_B && Number(valores.ABC_LIMITE_B) <= Number(valores.ABC_LIMITE_A)) encontrados.ABC_LIMITE_B = 'Precisa ser maior que o limite da classe A.';
    setErros(encontrados);
    if (Object.keys(encontrados).length) return;
    setSalvando(true);
    setErroGeral('');
    try {
      await api.put('/parametros', alterados.map((c) => ({ chave: c.chave, valor: Number(valores[c.chave]) })));
      avisar('Regras atualizadas', { detalhe: 'Os novos limites já valem para os alertas e para o caixa.' });
      parametros.recarregar();
      alertas.recarregar();
    } catch (e) {
      setErros(e.campos || {});
      setErroGeral(e.message);
    } finally {
      setSalvando(false);
    }
  };

  if (parametros.erro && !parametros.dados) return <section className="card p-0"><EstadoVazio erro={parametros.erro} onTentarNovamente={parametros.recarregar} /></section>;
  if (!parametros.dados) return <div className="flex flex-col gap-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-32 animate-pulse rounded-card bg-white" />)}</div>;

  const atual = Object.fromEntries(CAMPOS.map((c) => [c.chave, valores[c.chave] || '?']));

  return (
    <>
      <MensagemErro>{erroGeral}</MensagemErro>
      <div className="flex flex-col gap-4">
        {GRUPOS.map((g) => {
          const t = g.tipo ? tipoAlerta(g.tipo) : g;
          return (
            <section key={g.tipo || g.rotulo} className="card grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:items-center">
              <div className="flex flex-col gap-4">
                <h2 className="flex items-center gap-2.5 text-[16px]">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-[10px] ${g.tipo ? 'bg-mel-suave text-mel-icone' : 'bg-cobre-suave text-cobre'}`}><t.icone size={16} /></span>
                  {t.rotulo}
                </h2>
                <div className="flex flex-wrap gap-x-6 gap-y-4">
                  {g.campos.map((c) => (
                    <div key={c.chave}>
                      <label htmlFor={`par-${c.chave}`} className="rotulo">{c.rotulo}</label>
                      <div className="flex items-center gap-2.5">
                        <input id={`par-${c.chave}`} type="number" inputMode="numeric" min={c.min} max={c.max} step="1"
                          className={`campo w-24 text-right ${erros[c.chave] ? 'border-erro' : ''} ${valores[c.chave] !== originais[c.chave] ? 'border-cobre bg-cobre-suave/40' : ''}`}
                          value={valores[c.chave] ?? ''} onChange={(e) => setValores((v) => ({ ...v, [c.chave]: e.target.value }))} aria-invalid={Boolean(erros[c.chave])} />
                        <span className="text-sm text-apoio">{c.unidade}</span>
                      </div>
                      {erros[c.chave] && <p className="mt-1.5 text-xs font-semibold text-erro">{erros[c.chave]}</p>}
                    </div>
                  ))}
                </div>
              </div>
              <p className="rounded-[12px] bg-fundo p-4 text-[13.5px] leading-relaxed text-apoio">
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-vinho">Como funciona</span>
                {g.frase(atual)}
              </p>
            </section>
          );
        })}
      </div>

      <div className={`sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-[16px] border border-borda bg-white/90 px-4 py-3 shadow-elevada backdrop-blur-md transition ${alterados.length ? 'opacity-100' : 'pointer-events-none translate-y-2 opacity-0'}`} aria-hidden={!alterados.length}>
        <p className="text-sm"><b>{alterados.length}</b> {alterados.length === 1 ? 'limite alterado' : 'limites alterados'}</p>
        <div className="flex gap-2">
          <button type="button" className="btn-contorno" onClick={() => { setValores(originais); setErros({}); }} disabled={salvando}><RotateCcw size={15} />Desfazer</button>
          <button type="button" className="btn" onClick={salvar} disabled={salvando}><Save size={16} />{salvando ? 'Salvando…' : 'Salvar regras'}</button>
        </div>
      </div>
    </>
  );
}
