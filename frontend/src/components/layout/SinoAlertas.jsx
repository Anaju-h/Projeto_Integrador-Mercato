import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Bell, CheckCheck, PartyPopper, WifiOff } from 'lucide-react';
import { useAlertas } from '../../contexts/AlertasContext.jsx';
import { tipoAlerta } from '../../utils/alertas.js';
import { formatarDataHoraCurta } from '../../utils/formatadores.js';

const VISIVEIS = 5;

/**
 * Sino do topo: mostra quantos alertas novos existem e abre uma lista com os mais
 * importantes. Quando há mais do que cabe na lista, o rodapé leva à tela de Alertas.
 */
export default function SinoAlertas() {
  const { lista, novos, erro, dados, mudarStatus } = useAlertas();
  const [aberto, setAberto] = useState(false);
  const caixa = useRef(null);
  const navegar = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => setAberto(false), [pathname]);

  useEffect(() => {
    if (!aberto) return undefined;
    const fora = (e) => { if (!caixa.current?.contains(e.target)) setAberto(false); };
    const tecla = (e) => e.key === 'Escape' && setAberto(false);
    document.addEventListener('mousedown', fora);
    window.addEventListener('keydown', tecla);
    return () => { document.removeEventListener('mousedown', fora); window.removeEventListener('keydown', tecla); };
  }, [aberto]);

  const abrirAlerta = (a) => {
    if (a.status === 'ATIVO') mudarStatus([a.id], 'VISTO').catch(() => {});
    navegar(`/alertas?alerta=${a.id}`);
  };

  const marcarTodos = () => {
    const ids = lista.filter((a) => a.status === 'ATIVO').map((a) => a.id);
    if (ids.length) mudarStatus(ids, 'VISTO').catch(() => {});
  };

  const restantes = lista.length - VISIVEIS;

  return (
    <div className="relative" ref={caixa}>
      <button type="button" onClick={() => setAberto((a) => !a)} aria-expanded={aberto} aria-haspopup="dialog"
        aria-label={novos ? `Alertas: ${novos} novo(s)` : 'Alertas'}
        className={`relative flex h-[38px] w-[38px] items-center justify-center rounded-[11px] border bg-white transition ${aberto ? 'border-mel-borda text-tinta' : 'border-borda text-apoio hover:text-tinta'}`}>
        <Bell size={18} />
        {novos > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-mel px-1 text-[10.5px] font-bold text-tinta ring-2 ring-white">
            {novos > 9 ? '9+' : novos}
          </span>
        )}
      </button>

      {aberto && (
        <div role="dialog" aria-label="Alertas"
          className="absolute right-0 top-[calc(100%+10px)] z-30 w-[min(380px,calc(100vw-32px))] animate-surgir overflow-hidden rounded-[18px] border border-borda bg-white shadow-elevada">
          <div className="flex items-center justify-between border-b border-borda px-4 py-3">
            <div>
              <p className="font-titulo text-[16px] font-semibold">Alertas</p>
              <p className="text-xs text-apoio">{novos ? `${novos} novo(s) · ${lista.length} pendente(s)` : lista.length ? `${lista.length} pendente(s)` : 'Tudo em dia'}</p>
            </div>
            {novos > 0 && (
              <button type="button" onClick={marcarTodos} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-apoio hover:bg-fundo hover:text-tinta">
                <CheckCheck size={14} />Marcar como vistos
              </button>
            )}
          </div>

          {erro && !dados && (
            <p className="flex items-center gap-2 px-4 py-6 text-sm text-apoio"><WifiOff size={16} className="text-erro" />Alertas indisponíveis no momento.</p>
          )}
          {dados && lista.length === 0 && (
            <div className="flex flex-col items-center gap-1.5 px-4 py-8 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-sucesso-suave text-sucesso"><PartyPopper size={18} /></span>
              <p className="text-sm font-semibold">Nada pedindo atenção agora</p>
              <p className="text-xs text-apoio">Avisamos aqui quando algo precisar de você.</p>
            </div>
          )}

          {lista.length > 0 && (
            <ul className="max-h-[360px] overflow-y-auto p-1.5">
              {lista.slice(0, VISIVEIS).map((a) => {
                const t = tipoAlerta(a.tipo);
                const novo = a.status === 'ATIVO';
                return (
                  <li key={a.id}>
                    <button type="button" onClick={() => abrirAlerta(a)} className="flex w-full gap-3 rounded-[12px] px-2.5 py-2.5 text-left transition hover:bg-fundo">
                      <span className="flex h-8 w-8 flex-none items-center justify-center rounded-[10px] bg-mel-suave text-mel-icone"><t.icone size={16} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className={`truncate text-[13px] ${novo ? 'font-semibold' : 'font-medium text-apoio'}`}>{a.titulo}</span>
                          {novo && <span className="h-2 w-2 flex-none rounded-full bg-mel" aria-label="novo" />}
                        </span>
                        <span className="block truncate text-xs text-apoio">{a.dadosEntrada}</span>
                        <span className="mt-0.5 block text-[11px] text-apoio-claro">{t.curto}{a.criadoEm ? ` · ${formatarDataHoraCurta(a.criadoEm)}` : ''}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {(lista.length > 0 || (dados && !erro)) && (
            <Link to="/alertas" className="flex items-center justify-between border-t border-borda bg-fundo/60 px-4 py-3 text-[13px] font-semibold text-tinta transition hover:bg-fundo">
              {restantes > 0 ? `Ver todos os ${lista.length} alertas` : 'Abrir área de alertas'}
              <span className="flex items-center gap-1 text-xs font-medium text-apoio">{restantes > 0 && `+${restantes} não mostrados`}<ArrowRight size={14} /></span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
