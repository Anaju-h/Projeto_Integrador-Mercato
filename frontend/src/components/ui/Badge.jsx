/** Selo de status. O tom "ia" (amarelo) é reservado aos alertas inteligentes. */
const TONS = {
  sucesso: 'bg-green-100 text-green-900',
  aviso: 'bg-amber-100 text-amber-900',
  perigo: 'bg-red-100 text-red-900',
  info: 'bg-sky-100 text-marinho',
  escuro: 'bg-marinho text-white',
  ia: 'bg-mel text-marinho',
};

export default function Badge({ tom = 'info', children }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${TONS[tom]}`}>
      {children}
    </span>
  );
}
