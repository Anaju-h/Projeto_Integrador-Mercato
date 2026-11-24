/** Selo de status. O tom "ia" (amarelo) é exclusivo da parte inteligente. */
const TONS = {
  sucesso: 'bg-sucesso-suave text-sucesso',
  aviso: 'bg-aviso-suave text-aviso',
  perigo: 'bg-erro-suave text-erro',
  info: 'bg-garrafa-suave text-garrafa',
  vinho: 'bg-vinho-suave text-vinho',
  neutro: 'bg-[#EFEBE3] text-apoio',
  ia: 'border border-mel-borda bg-mel-suave text-mel-texto',
};
const COM_PONTO = ['sucesso', 'aviso', 'perigo', 'info', 'vinho'];

export default function Badge({ tom = 'neutro', children, pequeno = false }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-semibold ${pequeno ? 'px-2 py-px text-[10px] tracking-wide' : 'px-2.5 py-0.5 text-[11px]'} ${TONS[tom]}`}>
      {COM_PONTO.includes(tom) && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}
