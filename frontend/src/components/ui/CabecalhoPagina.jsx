/** Eyebrow (rótulo em caixa alta) + título + subtítulo à esquerda; ações à direita. */
export default function CabecalhoPagina({ eyebrow, titulo, subtitulo, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="titulo-pagina">{titulo}</h1>
        {subtitulo && <p className="mt-1.5 text-apoio">{subtitulo}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </div>
  );
}
