import { Inbox, RefreshCw, WifiOff } from 'lucide-react';

/**
 * Bloco centralizado para "não há nada aqui" ou "deu erro ao carregar".
 * Com `erro`, mostra o ícone de sem conexão e o botão "Tentar de novo" (onTentarNovamente).
 */
export default function EstadoVazio({ titulo, descricao, icone: Icone = Inbox, erro, onTentarNovamente, children }) {
  const IconeFinal = erro ? WifiOff : Icone;
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center" role={erro ? 'alert' : undefined}>
      <span className={`mb-1 flex h-12 w-12 items-center justify-center rounded-[14px] ${erro ? 'bg-erro-suave text-erro' : 'bg-fundo text-apoio'}`}>
        <IconeFinal size={22} />
      </span>
      <p className="font-semibold">{erro ? 'Não foi possível carregar' : titulo}</p>
      <p className="max-w-md text-sm text-apoio">{erro || descricao}</p>
      {erro && onTentarNovamente && (
        <button type="button" className="btn-contorno mt-3" onClick={onTentarNovamente}><RefreshCw size={15} />Tentar de novo</button>
      )}
      {children && <div className="mt-3 flex gap-2">{children}</div>}
    </div>
  );
}
