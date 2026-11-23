import { useCallback, useEffect, useState } from 'react';
import { api } from './services/api.js';

/** Busca dados de uma rota GET: { dados, carregando, erro, recarregar }. */
export function useApi(caminho) {
  const [estado, setEstado] = useState({ dados: null, carregando: true, erro: '' });

  const recarregar = useCallback(() => {
    setEstado((e) => ({ ...e, carregando: true, erro: '' }));
    api.get(caminho)
      .then((dados) => setEstado({ dados, carregando: false, erro: '' }))
      .catch((err) => setEstado({ dados: null, carregando: false, erro: err.message }));
  }, [caminho]);

  useEffect(recarregar, [recarregar]);
  return { ...estado, recarregar };
}
