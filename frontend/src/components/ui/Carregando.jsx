/** Esqueleto de carregamento (blocos cinza pulsando) em vez de texto. */
export default function Carregando({ linhas = 3 }) {
  return (
    <div className="flex flex-col gap-4" role="status" aria-label="Carregando">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-[126px] animate-pulse rounded-card bg-white/70" />)}
      </div>
      {Array.from({ length: linhas - 1 }, (_, i) => <div key={i} className="h-48 animate-pulse rounded-card bg-white/70" />)}
    </div>
  );
}
