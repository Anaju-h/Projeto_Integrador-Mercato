import { Search, X } from 'lucide-react';

/** Campo de busca da barra de filtros, com botão para limpar. */
export default function CampoBusca({ id, valor, onChange, placeholder, className = 'ml-auto w-full sm:w-72' }) {
  return (
    <div className={`relative ${className}`}>
      <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-apoio-claro" />
      <label htmlFor={id} className="sr-only">{placeholder}</label>
      <input id={id} className="campo h-9 pl-9 pr-8 text-[13px]" placeholder={placeholder} value={valor} onChange={(e) => onChange(e.target.value)} />
      {valor && <button type="button" onClick={() => onChange('')} aria-label="Limpar busca" className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-apoio-claro hover:text-tinta"><X size={14} /></button>}
    </div>
  );
}
