import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight, CornerDownLeft, LayoutGrid, Package, Receipt, Search, Truck, UserRound, X,
} from 'lucide-react';
import Flutuante from '../ui/Flutuante.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { api } from '../../services/api.js';
import { formatarMoeda } from '../../utils/formatadores.js';
import { semAcento } from '../../utils/texto.js';
import { GRUPOS } from './navegacao.js';

const POR_GRUPO = 5;
const VALIDADE = 60000; // os cadastros ficam guardados por 1 minuto para a busca responder na hora

/**
 * Busca do topo (Ctrl + K): procura telas, produtos, clientes, fornecedores (administrador)
 * e vendas pelo número. Cada resultado abre a tela certa já filtrada.
 */
export default function BuscaGlobal() {
  const { ehAdmin } = useAuth();
  const navegar = useNavigate();
  const { pathname } = useLocation();
  const caixa = useRef(null);
  const campo = useRef(null);
  const cache = useRef({ em: 0, dados: null });
  const [termo, setTermo] = useState('');
  const [aberto, setAberto] = useState(false);
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState('');
  const [ativo, setAtivo] = useState(0);

  // Ctrl/⌘ + K foca a busca
  useEffect(() => {
    const atalho = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); campo.current?.focus(); campo.current?.select(); }
    };
    window.addEventListener('keydown', atalho);
    return () => window.removeEventListener('keydown', atalho);
  }, []);

  useEffect(() => { setAberto(false); setTermo(''); }, [pathname]);

  const carregar = () => {
    if (cache.current.dados && Date.now() - cache.current.em < VALIDADE) { setDados(cache.current.dados); return; }
    setErro('');
    Promise.allSettled([api.get('/produtos'), api.get('/clientes'), ehAdmin ? api.get('/fornecedores') : Promise.resolve([])])
      .then(([p, c, f]) => {
        const d = { produtos: p.value || [], clientes: c.value || [], fornecedores: f.value || [] };
        if ([p, c, f].every((r) => r.status === 'rejected')) setErro('Não foi possível buscar agora.');
        cache.current = { em: Date.now(), dados: d };
        setDados(d);
      });
  };

  const telas = useMemo(() => {
    const lista = [{ para: '/vendas/nova', rotulo: 'Nova venda', grupo: 'Dia a dia' }, { para: '/alertas', rotulo: 'Alertas', grupo: 'Dia a dia' }];
    GRUPOS.forEach((g) => g.itens.forEach((i) => { if (!i.admin || ehAdmin) lista.push({ para: i.para, rotulo: i.rotulo, grupo: g.titulo }); }));
    return lista;
  }, [ehAdmin]);

  const grupos = useMemo(() => {
    const t = semAcento(termo.trim());
    if (!t) return [];
    const r = [];
    const numero = termo.trim().match(/^#?\s*(\d{1,7})$/);
    if (numero) {
      r.push({ titulo: 'Vendas', itens: [{ chave: `v${numero[1]}`, icone: Receipt, rotulo: `Venda #${numero[1]}`, detalhe: 'Abrir o detalhe da venda', para: `/vendas?venda=${numero[1]}` }] });
    }
    const tel = telas.filter((x) => semAcento(x.rotulo).includes(t)).slice(0, 3)
      .map((x) => ({ chave: `t${x.para}`, icone: LayoutGrid, rotulo: x.rotulo, detalhe: x.grupo, para: x.para }));
    if (tel.length) r.push({ titulo: 'Telas', itens: tel });
    if (dados) {
      const prod = dados.produtos.filter((p) => semAcento(p.descricao).includes(t) || String(p.codigo).includes(t)).slice(0, POR_GRUPO)
        .map((p) => ({
          chave: `p${p.id}`, icone: Package, rotulo: p.descricao,
          detalhe: `Cód. ${p.codigo} · ${formatarMoeda(p.precoVenda)}${p.tipo === 'FISICO' ? ` · ${p.estoqueAtual} em estoque` : ' · serviço'}`,
          para: `/produtos?busca=${encodeURIComponent(p.descricao)}`,
        }));
      if (prod.length) r.push({ titulo: 'Produtos', itens: prod });
      const cli = dados.clientes.filter((c) => semAcento(c.nome).includes(t)).slice(0, POR_GRUPO)
        .map((c) => ({ chave: `c${c.id}`, icone: UserRound, rotulo: c.nome, detalhe: c.ultimaCompra ? 'Cliente' : 'Cliente · ainda não comprou', para: `/clientes?busca=${encodeURIComponent(c.nome)}`, extra: { rotulo: 'Ver vendas', para: `/vendas?busca=${encodeURIComponent(c.nome)}` } }));
      if (cli.length) r.push({ titulo: 'Clientes', itens: cli });
      const forn = dados.fornecedores.filter((f) => semAcento(`${f.razaoSocial} ${f.contato || ''}`).includes(t)).slice(0, 3)
        .map((f) => ({ chave: `f${f.id}`, icone: Truck, rotulo: f.razaoSocial, detalhe: f.contato ? `Contato: ${f.contato}` : 'Fornecedor', para: `/fornecedores?busca=${encodeURIComponent(f.razaoSocial)}` }));
      if (forn.length) r.push({ titulo: 'Fornecedores', itens: forn });
    }
    return r;
  }, [termo, dados, telas]);

  const plano = useMemo(() => grupos.flatMap((g) => g.itens), [grupos]);
  useEffect(() => { setAtivo(0); }, [termo]);

  const ir = (item) => {
    if (!item) return;
    setAberto(false);
    setTermo('');
    campo.current?.blur();
    navegar(item.para);
  };

  const tecla = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAberto(true); setAtivo((i) => Math.min(i + 1, plano.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAtivo((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); ir(plano[ativo]); }
    else if (e.key === 'Escape') { if (termo) setTermo(''); else campo.current?.blur(); setAberto(false); }
  };

  const mostrar = aberto && termo.trim().length > 0;
  let indice = -1;
  return (
    <div ref={caixa} className="ml-0 w-full max-w-[400px] sm:ml-6">
      <label className="group flex h-10 w-full cursor-text items-center gap-2.5 rounded-[12px] bg-[#F1EEE7] px-3.5 text-apoio-claro transition-all duration-200 focus-within:bg-white focus-within:shadow-[0_0_0_1px_#D6D0C2,0_4px_14px_rgba(40,30,20,.06)] hover:bg-[#ECE8DF] focus-within:hover:bg-white">
        <Search size={16} className="flex-none transition-colors group-focus-within:text-cobre" />
        <input
          ref={campo} type="search" value={termo} autoComplete="off"
          onChange={(e) => { setTermo(e.target.value); setAberto(true); }}
          onFocus={() => { carregar(); if (termo) setAberto(true); }}
          onKeyDown={tecla}
          className="w-full appearance-none border-0 bg-transparent p-0 text-[13px] text-tinta outline-none ring-0 placeholder:text-apoio-claro focus:outline-none focus:ring-0 focus-visible:ring-0 [&::-webkit-search-cancel-button]:hidden"
          placeholder={ehAdmin ? 'Buscar produtos, clientes, vendas, telas…' : 'Buscar produtos, clientes, vendas…'}
          aria-label="Buscar (atalho: Ctrl + K)" role="combobox" aria-expanded={mostrar} aria-controls="busca-global-lista"
        />
        {termo && <button type="button" onClick={() => { setTermo(''); campo.current?.focus(); }} aria-label="Limpar busca" className="rounded p-0.5 text-apoio-claro hover:text-tinta"><X size={14} /></button>}
      </label>

      <Flutuante ancora={caixa} aberto={mostrar} onFechar={() => setAberto(false)} largura={440} alturaIdeal={440} rotulo="Resultados da busca">
        <div id="busca-global-lista" role="listbox" className="min-h-0 flex-1 overflow-y-auto p-1.5">
          {!dados && !erro && <p className="px-3 py-4 text-sm text-apoio">Buscando…</p>}
          {erro && <p className="px-3 py-4 text-sm text-erro">{erro}</p>}
          {dados && plano.length === 0 && (
            <p className="px-3 py-4 text-sm text-apoio">Nada encontrado para “{termo.trim()}”. Tente parte do nome ou o número da venda.</p>
          )}
          {grupos.map((g) => (
            <div key={g.titulo} className="mb-1">
              <p className="px-3 pb-1 pt-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-apoio-claro">{g.titulo}</p>
              {g.itens.map((item) => {
                indice += 1;
                const i = indice;
                const sel = i === ativo;
                return (
                  <div key={item.chave} role="option" aria-selected={sel} onMouseEnter={() => setAtivo(i)}
                    className={`group flex items-center gap-3 rounded-[11px] px-3 py-2 ${sel ? 'bg-fundo' : ''}`}>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => ir(item)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <span className={`flex h-8 w-8 flex-none items-center justify-center rounded-[10px] ${sel ? 'bg-garrafa text-white' : 'bg-garrafa-suave text-garrafa'}`}><item.icone size={15} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-semibold">{item.rotulo}</span>
                        <span className="block truncate text-xs text-apoio">{item.detalhe}</span>
                      </span>
                    </button>
                    {item.extra && (
                      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => ir(item.extra)}
                        className="flex-none rounded-lg px-2 py-1 text-xs font-semibold text-vinho hover:bg-white">{item.extra.rotulo}</button>
                    )}
                    {sel && !item.extra && <CornerDownLeft size={14} className="flex-none text-apoio-claro" />}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        {plano.length > 0 && (
          <p className="flex flex-none items-center gap-1 border-t border-borda px-4 py-2 text-[11.5px] text-apoio-claro">
            ↑ ↓ para escolher · Enter para abrir <ArrowRight size={11} /> · Esc para fechar
          </p>
        )}
      </Flutuante>
    </div>
  );
}
