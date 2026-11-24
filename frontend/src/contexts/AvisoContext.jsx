import { createContext, useCallback, useContext, useState } from 'react';
import { CircleCheck, X, CircleX } from 'lucide-react';

/**
 * Avisos discretos no canto da tela ("Produto salvo", "Estoque atualizado"…).
 * Somem sozinhos em 4s. Uso: const avisar = useAviso(); avisar('Produto salvo').
 */
const AvisoContext = createContext(() => {});

export function AvisoProvider({ children }) {
  const [avisos, setAvisos] = useState([]);

  const fechar = useCallback((id) => setAvisos((a) => a.filter((x) => x.id !== id)), []);
  const avisar = useCallback((texto, { tom = 'sucesso', detalhe } = {}) => {
    const id = Date.now() + Math.random();
    setAvisos((a) => [...a.slice(-2), { id, texto, tom, detalhe }]);
    setTimeout(() => fechar(id), 4000);
  }, [fechar]);

  return (
    <AvisoContext.Provider value={avisar}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[70] flex w-[min(360px,calc(100vw-40px))] flex-col gap-2" aria-live="polite">
        {avisos.map(({ id, texto, tom, detalhe }) => (
          <div key={id} className="pointer-events-auto flex animate-surgir items-start gap-3 rounded-[14px] border border-borda bg-white p-3 shadow-elevada">
            <span className={`flex h-7 w-7 flex-none items-center justify-center rounded-[9px] ${tom === 'erro' ? 'bg-erro-suave text-erro' : 'bg-sucesso-suave text-sucesso'}`}>
              {tom === 'erro' ? <CircleX size={16} /> : <CircleCheck size={16} />}
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-[13.5px] font-semibold">{texto}</p>
              {detalhe && <p className="mt-0.5 text-xs text-apoio">{detalhe}</p>}
            </div>
            <button type="button" onClick={() => fechar(id)} aria-label="Fechar aviso" className="rounded-lg p-1 text-apoio-claro hover:text-tinta"><X size={15} /></button>
          </div>
        ))}
      </div>
    </AvisoContext.Provider>
  );
}

export const useAviso = () => useContext(AvisoContext);
