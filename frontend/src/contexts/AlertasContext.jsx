import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api.js';
import { ordenarAlertas } from '../utils/alertas.js';

/**
 * Alertas pendentes (status ATIVO ou VISTO), compartilhados entre o sino do topo,
 * o Painel e a tela de Alertas, para o número ser sempre o mesmo em todo lugar.
 * Atualiza sozinho a cada 2 minutos.
 */
const AlertasContext = createContext(null);
const INTERVALO = 120000;

export function AlertasProvider({ children }) {
  const [estado, setEstado] = useState({ dados: null, carregando: true, erro: '' });

  const recarregar = useCallback(() => {
    setEstado((e) => ({ ...e, carregando: true }));
    api.get('/alertas')
      .then((dados) => setEstado({ dados: ordenarAlertas(dados || []), carregando: false, erro: '' }))
      .catch((err) => setEstado((e) => ({ ...e, carregando: false, erro: err.message })));
  }, []);

  useEffect(() => {
    recarregar();
    const id = setInterval(recarregar, INTERVALO);
    return () => clearInterval(id);
  }, [recarregar]);

  /** Muda o status de um ou mais alertas. Atualiza a tela na hora e desfaz se a API recusar. */
  const mudarStatus = useCallback(async (ids, status) => {
    const anterior = estado.dados;
    setEstado((e) => ({
      ...e,
      dados: e.dados && (status === 'RESOLVIDO'
        ? e.dados.filter((a) => !ids.includes(a.id))
        : e.dados.map((a) => (ids.includes(a.id) ? { ...a, status } : a))),
    }));
    try {
      await api.patch('/alertas/status', { ids, status });
    } catch (err) {
      setEstado((e) => ({ ...e, dados: anterior }));
      throw err;
    }
  }, [estado.dados]);

  const valor = useMemo(() => {
    const lista = estado.dados || [];
    return { ...estado, lista, novos: lista.filter((a) => a.status === 'ATIVO').length, recarregar, mudarStatus };
  }, [estado, recarregar, mudarStatus]);

  return <AlertasContext.Provider value={valor}>{children}</AlertasContext.Provider>;
}

export const useAlertas = () => useContext(AlertasContext);
