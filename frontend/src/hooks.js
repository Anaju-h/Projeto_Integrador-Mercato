import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './services/api.js';

/** Busca dados de uma rota GET: { dados, carregando, erro, recarregar }. Com caminho nulo, não busca. */
export function useApi(caminho) {
  const [estado, setEstado] = useState({ dados: null, carregando: true, erro: '' });

  const recarregar = useCallback(() => {
    if (!caminho) { setEstado({ dados: null, carregando: false, erro: '' }); return; }
    setEstado((e) => ({ ...e, carregando: true, erro: '' }));
    api.get(caminho)
      .then((dados) => setEstado({ dados, carregando: false, erro: '' }))
      .catch((err) => setEstado((e) => ({ dados: e.dados, carregando: false, erro: err.message })));
  }, [caminho]);

  useEffect(recarregar, [recarregar]);
  return { ...estado, recarregar };
}

/** Anima um número de onde estava até `alvo` (≈0,6s). Respeita "reduzir movimento". */
export function useContagem(alvo, duracao = 600) {
  const reduzir = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [valor, setValor] = useState(reduzir ? alvo : 0);
  const anterior = useRef(0);

  useEffect(() => {
    const inicio = anterior.current;
    anterior.current = alvo;
    if (reduzir || inicio === alvo) { setValor(alvo); return undefined; }
    let quadro;
    const t0 = performance.now();
    const passo = (t) => {
      const p = Math.min((t - t0) / duracao, 1);
      const suave = 1 - (1 - p) ** 3;
      setValor(inicio + (alvo - inicio) * suave);
      if (p < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [alvo, duracao, reduzir]);

  return valor;
}
