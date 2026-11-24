/**
 * Campo de formulário com rótulo, dica e mensagem de erro (acessível: aria-invalid + aria-describedby).
 * Use `children` para selects ou campos especiais; senão renderiza um <input>.
 */
export default function Campo({ id, rotulo, obrigatorio, erro, dica, children, className = '', ...input }) {
  const idDescricao = erro ? `${id}-erro` : dica ? `${id}-dica` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="rotulo">
        {rotulo}{obrigatorio && <span className="text-erro" aria-hidden="true"> *</span>}
      </label>
      {children || (
        <input id={id} className={`campo ${erro ? 'border-erro focus:border-erro focus:ring-erro/15' : ''}`}
          aria-invalid={Boolean(erro)} aria-describedby={idDescricao} {...input} />
      )}
      {erro && <p id={`${id}-erro`} className="mt-1.5 text-xs font-semibold text-erro">{erro}</p>}
      {!erro && dica && <p id={`${id}-dica`} className="mt-1.5 text-xs text-apoio-claro">{dica}</p>}
    </div>
  );
}
