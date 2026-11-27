import { forwardRef, useEffect, useState } from 'react';
import { Package, Plus, Search, Wrench, X } from 'lucide-react';
import { api, consulta } from '../../services/api.js';
import { formatarMoeda, formatarNumero } from '../../utils/formatadores.js';
import { situacaoEstoque } from '../../utils/estoque.js';

/**
 * Busca de produtos do caixa. Usa GET /produtos/busca, que consulta os índices em árvore AVL
 * do back-end pelo começo de qualquer palavra do nome ou pelo código. Teclado: ↑/↓ escolhem, Enter adiciona, Esc limpa.
 */
const BuscaProduto = forwardRef(function BuscaProduto({ noCarrinho, onAdicionar, desabilitada }, ref) {
  const [busca, setBusca] = useState('');
  const [resultado, setResultado] = useState(null);
  const [ativo, setAtivo] = useState(0);
  const prefixo = busca.trim();

  useEffect(() => {
    if (!prefixo) return undefined;
    let valida = true;
    const espera = setTimeout(() => {
      api.get(`/produtos/busca${consulta({ prefixo })}`)
        .then((produtos) => { if (valida) { setResultado({ prefixo, produtos }); setAtivo(0); } })
        .catch((erro) => { if (valida) setResultado({ prefixo, erro: erro.message }); });
    }, 200);
    return () => { valida = false; clearTimeout(espera); };
  }, [prefixo]);

  const atual = prefixo && resultado?.prefixo === prefixo ? resultado : null;
  const lista = atual?.produtos || [];
  const disponivel = (p) => p.tipo === 'SERVICO' || p.estoqueAtual - (noCarrinho[p.id] || 0) > 0;

  const escolher = (p) => {
    if (!p || !disponivel(p)) return;
    onAdicionar(p);
    setBusca('');
    setResultado(null);
  };

  const tecla = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAtivo((i) => Math.min(i + 1, lista.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setAtivo((i) => Math.max(i - 1, 0)); }
    if (e.key === 'Enter') { e.preventDefault(); escolher(lista[ativo]); }
    if (e.key === 'Escape' && busca) { e.stopPropagation(); setBusca(''); }
  };

  return (
    <section className="card relative z-10 p-0" aria-label="Buscar produto ou serviço">
      <div className="flex items-center gap-3 px-4 py-3.5">
        <Search size={19} className="flex-none text-cobre" />
        <label htmlFor="busca-caixa" className="sr-only">Buscar produto ou serviço</label>
        <input
          id="busca-caixa" ref={ref} autoFocus autoComplete="off" disabled={desabilitada}
          className="h-10 w-full border-0 bg-transparent p-0 text-[15px] outline-none placeholder:text-apoio-claro focus:ring-0"
          placeholder="Buscar produto por nome ou código (ex.: canastra, azeite, 1101)"
          value={busca} onChange={(e) => setBusca(e.target.value)} onKeyDown={tecla}
          role="combobox" aria-expanded={lista.length > 0} aria-controls="resultados-caixa"
          aria-activedescendant={lista.length ? `resultado-${lista[ativo]?.id}` : undefined}
        />
        {busca && <button type="button" onClick={() => setBusca('')} aria-label="Limpar busca" className="rounded-lg p-1.5 text-apoio-claro hover:bg-fundo hover:text-tinta"><X size={16} /></button>}
        <span className="hidden flex-none text-[11px] text-apoio-claro sm:block">atalho <kbd className="rounded-md border border-borda bg-fundo px-1.5 py-0.5 font-sans text-apoio">F2</kbd> ou <kbd className="rounded-md border border-borda bg-fundo px-1.5 py-0.5 font-sans text-apoio">/</kbd></span>
      </div>

      {prefixo && (
        <div className="border-t border-borda" aria-live="polite">
          {!atual && <p className="px-5 py-4 text-sm text-apoio">Buscando…</p>}
          {atual?.erro && <p className="px-5 py-4 text-sm text-erro">{atual.erro}</p>}
          {atual && !atual.erro && lista.length === 0 && (
            <p className="px-5 py-4 text-sm text-apoio">Nenhum produto com “{prefixo}”. Tente outra palavra do nome ou o código.</p>
          )}
          {lista.length > 0 && (
            <ul id="resultados-caixa" role="listbox" className="max-h-[320px] overflow-y-auto p-1.5">
              {lista.map((p, i) => {
                const servico = p.tipo === 'SERVICO';
                const restante = servico ? null : p.estoqueAtual - (noCarrinho[p.id] || 0);
                const s = servico ? null : situacaoEstoque({ ...p, estoqueAtual: restante });
                const pode = disponivel(p);
                return (
                  <li key={p.id} id={`resultado-${p.id}`} role="option" aria-selected={i === ativo} aria-disabled={!pode}>
                    <button type="button" disabled={!pode} onMouseEnter={() => setAtivo(i)} onClick={() => escolher(p)}
                      className={`flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-left transition ${i === ativo && pode ? 'bg-garrafa-suave' : 'hover:bg-fundo'} disabled:cursor-not-allowed disabled:opacity-50`}>
                      <span className={`flex h-9 w-9 flex-none items-center justify-center rounded-[10px] ${servico ? 'bg-vinho-suave text-vinho' : 'bg-white text-garrafa shadow-suave'}`}>
                        {servico ? <Wrench size={16} /> : <Package size={16} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{p.descricao}</span>
                        <span className="block text-xs text-apoio">
                          Cód. {p.codigo} · {servico ? 'Serviço' : (
                            <span className={s === 'ESGOTADO' ? 'font-semibold text-erro' : s === 'BAIXO' ? 'font-semibold text-aviso' : ''}>
                              {restante <= 0 ? 'Sem estoque' : `${formatarNumero(restante)} disponível(is)`}
                            </span>
                          )}
                        </span>
                      </span>
                      <span className="numero">{formatarMoeda(p.precoVenda)}</span>
                      {pode && <span className={`flex h-8 w-8 items-center justify-center rounded-[10px] ${i === ativo ? 'bg-garrafa text-white' : 'border border-borda-forte text-apoio'}`}><Plus size={16} /></span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {lista.length > 0 && <p className="border-t border-borda px-5 py-2 text-[11.5px] text-apoio-claro">↑ ↓ para escolher · Enter para adicionar · Esc para limpar</p>}
        </div>
      )}
    </section>
  );
});

export default BuscaProduto;
