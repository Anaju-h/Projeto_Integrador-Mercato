import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle } from 'lucide-react';

/** Janela de confirmação para ações que mudam dados (inativar, cancelar…). Esc ou "Voltar" fecham. */
export default function Confirmacao({ aberta, titulo, descricao, rotuloConfirmar = 'Confirmar', perigo = false, ocupado = false, onConfirmar, onCancelar }) {
  const id = useId();
  const botao = useRef(null);

  useEffect(() => {
    if (!aberta) return undefined;
    botao.current?.focus();
    const tecla = (e) => e.key === 'Escape' && onCancelar();
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [aberta, onCancelar]);

  if (!aberta) return null;
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-tinta/25 backdrop-blur-[2px]" onClick={onCancelar} aria-hidden="true" />
      <div role="alertdialog" aria-modal="true" aria-labelledby={id} className="relative w-full max-w-[420px] animate-surgir rounded-card border border-borda bg-white p-6 shadow-elevada">
        <div className="flex gap-4">
          <span className={`flex h-10 w-10 flex-none items-center justify-center rounded-[12px] ${perigo ? 'bg-erro-suave text-erro' : 'bg-garrafa-suave text-garrafa'}`}><AlertTriangle size={19} /></span>
          <div>
            <h2 id={id} className="text-lg">{titulo}</h2>
            {descricao && <p className="mt-1.5 text-sm text-apoio">{descricao}</p>}
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-contorno" onClick={onCancelar} disabled={ocupado}>Voltar</button>
          <button ref={botao} type="button" className={`btn ${perigo ? 'bg-erro hover:bg-[#8A2317]' : ''}`} onClick={onConfirmar} disabled={ocupado}>
            {ocupado ? 'Aguarde…' : rotuloConfirmar}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
