import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api.js';
import { ordenarAlertas } from '../utils/alertas.js';
import { useAuth } from './AuthContext.jsx';

/**
 * Alertas pendentes (status ATIVO ou VISTO), compartilhados entre o sino do topo,
 * o Painel e a tela de Alertas, para o número ser sempre o mesmo em todo lugar.
 * Atualiza sozinho a cada 2 minutos.
 */
const AlertasContext = createContext(null);
const INTERVALO = 120000;

export function AlertasProvider({ children }) {
  const { usuario } = useAuth();
  const sessao = usuario ? `${usuario.id}:${usuario.perfil}` : null;
  const [estado, setEstado] = useState(null);
  const [revisao, setRevisao] = useState(0);

  const recarregar = useCallback(() => setRevisao((r) => r + 1), []);

  useEffect(() => {
    if (!sessao) return undefined;
    let ativa = true;
    setEstado((e) => ({ sessao, dados: e?.sessao === sessao ? e.dados : null, carregando: true, erro: '' }));
    api.get('/alertas')
      .then((dados) => {
        if (ativa) setEstado({ sessao, dados: ordenarAlertas(dados || []), carregando: false, erro: '' });
      })
      .catch((err) => {
        if (ativa) setEstado((e) => ({ ...e, carregando: false, erro: err.message }));
      });
    return () => { ativa = false; };
  }, [revisao, sessao]);

  useEffect(() => {
    if (!sessao) return undefined;
    const id = setInterval(recarregar, INTERVALO);
    return () => {
      clearInterval(id);
      setEstado(null);
    };
  }, [recarregar, sessao]);

  /** Atualiza na tela na hora (sem reordenar) e confirma com o servidor; desfaz se a API recusar. */
  const mudarStatus = useCallback(async (ids, status) => {
    let anterior = null;
    setEstado((e) => {
      if (!e?.dados) return e;
      anterior = e.dados;
      const dados = status === 'RESOLVIDO'
        ? e.dados.filter((a) => !ids.includes(a.id))
        : e.dados.map((a) => (ids.includes(a.id) ? { ...a, status } : a));
      return { ...e, dados };
    });
    try {
      await api.patch('/alertas/status', { ids, status });
      recarregar();
    } catch (err) {
      if (anterior) setEstado((e) => ({ ...e, dados: anterior }));
      throw err;
    }
  }, [recarregar]);

  const valor = useMemo(() => {
    const atual = estado?.sessao === sessao ? estado : { dados: null, carregando: Boolean(sessao), erro: '' };
    const lista = atual.dados || [];
    return { ...atual, lista, novos: lista.filter((a) => a.status === 'ATIVO').length, recarregar, mudarStatus };
  }, [estado, sessao, recarregar, mudarStatus]);

  return <AlertasContext.Provider value={valor}>{children}</AlertasContext.Provider>;
}

export const useAlertas = () => useContext(AlertasContext);
