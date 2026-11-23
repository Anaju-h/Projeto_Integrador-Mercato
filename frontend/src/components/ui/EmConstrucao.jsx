/** Placeholder das páginas ainda não implementadas. Remova ao implementar a tela. */
export default function EmConstrucao({ titulo, descricao, issue }) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="titulo-pagina">{titulo}</h1>
      <div className="card text-apoio">
        <p>{descricao}</p>
        {issue && <p className="mt-2 text-sm">Tarefa: {issue}</p>}
        <p className="mt-2 text-sm">Protótipo em <code>docs/identidade-visual/telas/</code>.</p>
      </div>
    </div>
  );
}
