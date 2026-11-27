import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, Banknote, CircleCheck, CreditCard, Minus, Percent, Plus, QrCode, Receipt, ShoppingBasket, Trash2,
} from 'lucide-react';
import CabecalhoPagina from '../components/ui/CabecalhoPagina.jsx';
import Confirmacao from '../components/ui/Confirmacao.jsx';
import MensagemErro from '../components/ui/MensagemErro.jsx';
import { useAviso } from '../contexts/AvisoContext.jsx';
import { useApi } from '../hooks.js';
import { api } from '../services/api.js';
import { formatarMoeda } from '../utils/formatadores.js';
import BuscaProduto from './novaVenda/BuscaProduto.jsx';
import Seletor from '../components/ui/Seletor.jsx';

const PAGAMENTOS = [
  { valor: 'PIX', rotulo: 'Pix', icone: QrCode },
  { valor: 'DINHEIRO', rotulo: 'Dinheiro', icone: Banknote },
  { valor: 'CARTAO_DEBITO', rotulo: 'Débito', icone: CreditCard },
  { valor: 'CARTAO_CREDITO', rotulo: 'Crédito', icone: CreditCard },
];

/** Converte texto digitado ("12,50" ou "12.5") em centavos inteiros (contas sem erro de ponto flutuante). */
const centavos = (texto) => {
  const n = Number(String(texto).replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) ? Math.round(n * 100) : NaN;
};
const reais = (c) => formatarMoeda(c / 100);

/** Controle de quantidade com − e +, respeitando o estoque disponível. */
function Quantidade({ item, onMudar, desabilitado }) {
  const max = item.tipo === 'FISICO' ? item.estoqueAtual : Infinity;
  const q = Number(item.quantidade) || 0;
  const botao = 'flex h-8 w-8 items-center justify-center rounded-[9px] text-apoio transition hover:bg-white hover:text-tinta disabled:opacity-30 disabled:hover:bg-transparent';
  return (
    <div className="inline-flex items-center rounded-[11px] bg-[#ECE8DF] p-[3px]">
      <button type="button" className={botao} onClick={() => onMudar(q - 1)} disabled={desabilitado || q <= 1} aria-label={`Diminuir ${item.descricao}`}><Minus size={14} /></button>
      <input type="number" inputMode="numeric" min="1" max={Number.isFinite(max) ? max : undefined} step="1"
        className="numero h-8 w-12 border-0 bg-transparent p-0 text-center text-sm outline-none focus:ring-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        value={item.quantidade} disabled={desabilitado} aria-label={`Quantidade de ${item.descricao}`}
        onChange={(e) => onMudar(e.target.value === '' ? '' : Number(e.target.value))}
        onBlur={() => { if (!q || q < 1) onMudar(1); }} />
      <button type="button" className={botao} onClick={() => onMudar(q + 1)} disabled={desabilitado || q >= max} aria-label={`Aumentar ${item.descricao}`}><Plus size={14} /></button>
    </div>
  );
}

/** Tela mostrada logo depois de registrar: resumo, troco e atalho para a próxima venda. */
function VendaConcluida({ venda, troco, onNova }) {
  const botao = useRef(null);
  useEffect(() => { botao.current?.focus(); }, []);
  return (
    <section className="card mx-auto flex w-full max-w-[520px] animate-surgir flex-col items-center gap-3 py-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sucesso-suave text-sucesso"><CircleCheck size={28} /></span>
      <p className="eyebrow mb-0 mt-2">Venda #{venda.id} registrada</p>
      <p className="numero text-[34px]">{formatarMoeda(venda.total)}</p>
      <p className="text-sm text-apoio">
        {venda.itens.length} {venda.itens.length === 1 ? 'item' : 'itens'} · {PAGAMENTOS.find((p) => p.valor === venda.formaPagamento)?.rotulo}
        {venda.cliente ? ` · ${venda.cliente}` : ''}
      </p>
      {troco > 0 && (
        <p className="mt-1 rounded-[14px] bg-mel-suave px-5 py-3 text-mel-texto">Troco: <b className="numero text-[20px]">{reais(troco)}</b></p>
      )}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button ref={botao} type="button" className="btn-acao" onClick={onNova}><Plus size={16} />Nova venda</button>
        <Link to={`/vendas?venda=${venda.id}`} className="btn-contorno"><Receipt size={16} />Ver detalhes</Link>
      </div>
      <p className="text-xs text-apoio-claro">Enter inicia a próxima venda</p>
    </section>
  );
}

export default function NovaVenda() {
  const avisar = useAviso();
  const navegar = useNavigate();
  const clientes = useApi('/clientes');
  const regras = useApi('/vendas/regras');
  const busca = useRef(null);

  const [itens, setItens] = useState([]);
  const [clienteId, setClienteId] = useState('');
  const [pagamento, setPagamento] = useState('PIX');
  const [desconto, setDesconto] = useState('');
  const [descontoEmPct, setDescontoEmPct] = useState(false);
  const [recebido, setRecebido] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [concluida, setConcluida] = useState(null);
  const [limpar, setLimpar] = useState(false);

  // Contas em centavos
  const subtotal = itens.reduce((s, i) => s + Math.round(Number(i.precoVenda) * 100) * (Number(i.quantidade) || 0), 0);
  const descontoDigitado = desconto === '' ? 0 : centavos(desconto);
  const descontoCent = descontoEmPct
    ? Math.round((subtotal * (Number(String(desconto).replace(',', '.')) || 0)) / 100)
    : descontoDigitado;
  const total = Math.max(0, subtotal - (Number.isFinite(descontoCent) ? descontoCent : 0));
  // RN: o operador só dá desconto até o limite definido pelo administrador (null = sem limite)
  const limitePct = regras.dados?.descontoMaximoPercentual ?? null;
  const limiteCent = limitePct == null ? null : Math.floor((subtotal * limitePct) / 100);
  const acimaDoLimite = limiteCent != null && Number.isFinite(descontoCent) && descontoCent > limiteCent;
  const recebidoCent = recebido === '' ? 0 : centavos(recebido);
  const troco = pagamento === 'DINHEIRO' && recebidoCent > total ? recebidoCent - total : 0;
  const unidades = itens.reduce((s, i) => s + (Number(i.quantidade) || 0), 0);
  const noCarrinho = useMemo(() => Object.fromEntries(itens.map((i) => [i.id, Number(i.quantidade) || 0])), [itens]);

  const focarBusca = () => setTimeout(() => busca.current?.focus(), 0);

  // F2 volta para a busca; Ctrl+Enter finaliza
  useEffect(() => {
    const atalho = (e) => {
      const alvo = e.target;
      const digitando = alvo instanceof HTMLElement && (alvo.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(alvo.tagName));
      if (e.key === 'F2' || (e.key === '/' && !digitando)) { e.preventDefault(); busca.current?.focus(); return; }
      // Começar a digitar fora de um campo já vai para a busca (como num caixa)
      if (!digitando && !concluida && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && /\S/.test(e.key)) {
        busca.current?.focus();
      }
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !concluida) { e.preventDefault(); document.getElementById('form-venda')?.requestSubmit(); }
    };
    window.addEventListener('keydown', atalho);
    return () => window.removeEventListener('keydown', atalho);
  }, [concluida]);

  const adicionar = (produto) => {
    setErro('');
    setItens((lista) => {
      const existente = lista.find((i) => i.id === produto.id);
      if (!existente) return [...lista, { ...produto, quantidade: 1 }];
      return lista.map((i) => (i.id === produto.id ? { ...i, quantidade: (Number(i.quantidade) || 0) + 1 } : i));
    });
    focarBusca();
  };

  const mudarQuantidade = (id, q) => setItens((lista) => lista.map((i) => {
    if (i.id !== id) return i;
    if (q === '') return { ...i, quantidade: '' };
    const max = i.tipo === 'FISICO' ? i.estoqueAtual : Infinity;
    return { ...i, quantidade: Math.max(1, Math.min(max, Math.trunc(q))) };
  }));

  const recomecar = () => {
    setItens([]); setClienteId(''); setPagamento('PIX'); setDesconto(''); setDescontoEmPct(false);
    setRecebido(''); setErro(''); setConcluida(null); setLimpar(false);
    focarBusca();
  };

  const finalizar = async (e) => {
    e.preventDefault();
    if (enviando) return;
    setErro('');
    if (!itens.length) { setErro('Adicione pelo menos um item à venda.'); return; }
    if (itens.some((i) => !Number.isInteger(Number(i.quantidade)) || Number(i.quantidade) < 1)) { setErro('Informe uma quantidade inteira maior que zero para cada item.'); return; }
    if (!Number.isFinite(descontoCent) || descontoCent < 0 || descontoCent > subtotal) { setErro('O desconto deve ficar entre zero e o subtotal.'); return; }
    if (acimaDoLimite) { setErro(`O desconto passa do limite do operador (${limitePct}% do subtotal, até ${reais(limiteCent)}). Peça ao administrador.`); return; }
    if (pagamento === 'DINHEIRO' && recebido !== '' && recebidoCent < total) { setErro('O valor recebido é menor que o total.'); return; }

    setEnviando(true);
    try {
      const venda = await api.post('/vendas', {
        clienteId: clienteId ? Number(clienteId) : null,
        formaPagamento: pagamento,
        desconto: descontoCent / 100,
        itens: itens.map((i) => ({ produtoId: i.id, quantidade: Number(i.quantidade) })),
      });
      avisar('Venda registrada', { detalhe: `Venda #${venda.id} · ${formatarMoeda(venda.total)}` });
      setConcluida({ venda: { ...venda, formaPagamento: pagamento }, troco });
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setEnviando(false);
    }
  };

  // Enter na tela de concluída inicia a próxima venda (o botão já está focado)
  if (concluida) {
    return (
      <div className="flex flex-col gap-6">
        <CabecalhoPagina eyebrow="Operação · Caixa" titulo="Nova venda" />
        <VendaConcluida venda={concluida.venda} troco={concluida.troco} onNova={recomecar} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina eyebrow="Operação · Caixa" titulo="Nova venda" subtitulo="Busque por qualquer palavra do nome ou pelo código, ajuste as quantidades e finalize.">
        <button type="button" className="btn-contorno" onClick={() => (itens.length ? setLimpar(true) : navegar('/vendas'))}>
          {itens.length ? 'Cancelar venda' : 'Voltar para vendas'}
        </button>
      </CabecalhoPagina>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_370px]">
        <div className="flex min-w-0 flex-col gap-4">
          <BuscaProduto ref={busca} noCarrinho={noCarrinho} onAdicionar={adicionar} desabilitada={enviando} />

          <section className="card p-0" aria-label="Itens da venda">
            <div className="flex items-center justify-between border-b border-borda px-5 py-4">
              <h2 className="text-lg">Itens da venda</h2>
              {itens.length > 0 && <span className="text-xs text-apoio">{itens.length} produto(s) · {unidades} unidade(s)</span>}
            </div>
            {itens.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
                <span className="mb-1 flex h-12 w-12 items-center justify-center rounded-[14px] bg-fundo text-apoio"><ShoppingBasket size={22} /></span>
                <p className="font-semibold">A cesta está vazia</p>
                <p className="max-w-sm text-sm text-apoio">Digite as primeiras letras de um produto na busca acima e aperte Enter para adicionar.</p>
              </div>
            ) : (
              <ul className="divide-y divide-borda">
                {itens.map((i) => {
                  const sub = Math.round(Number(i.precoVenda) * 100) * (Number(i.quantidade) || 0);
                  const noLimite = i.tipo === 'FISICO' && Number(i.quantidade) >= i.estoqueAtual;
                  return (
                    <li key={i.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{i.descricao}</p>
                        <p className="text-xs text-apoio">
                          {formatarMoeda(i.precoVenda)} cada
                          {noLimite && <span className="font-semibold text-aviso"> · todo o estoque ({i.estoqueAtual})</span>}
                        </p>
                      </div>
                      <Quantidade item={i} desabilitado={enviando} onMudar={(q) => mudarQuantidade(i.id, q)} />
                      <span className="numero w-24 text-right">{reais(sub)}</span>
                      <button type="button" disabled={enviando} onClick={() => setItens((l) => l.filter((x) => x.id !== i.id))}
                        aria-label={`Remover ${i.descricao}`} className="rounded-lg p-2 text-apoio-claro transition hover:bg-erro-suave hover:text-erro"><Trash2 size={16} /></button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Resumo e pagamento (fixo ao rolar no desktop) */}
        <form id="form-venda" onSubmit={finalizar} noValidate className="card flex flex-col gap-5 lg:sticky lg:top-[96px]">
          <div>
            <label htmlFor="venda-cliente" className="rotulo">Cliente <span className="font-normal text-apoio-claro">(opcional)</span></label>
            <Seletor id="venda-cliente" valor={clienteId} onChange={setClienteId} desabilitado={enviando || clientes.carregando} busca
              placeholder={clientes.carregando ? 'Carregando clientes…' : 'Cliente avulso'}
              opcoes={[{ valor: '', rotulo: 'Cliente avulso', detalhe: 'Venda sem identificar o cliente' },
                ...(clientes.dados || []).map((c) => ({ valor: String(c.id), rotulo: c.nome, detalhe: c.telefone ? c.telefone.replace(/^(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3') : c.email || undefined }))]} />
          </div>

          <fieldset>
            <legend className="rotulo">Forma de pagamento</legend>
            <div className="grid grid-cols-4 gap-1.5">
              {PAGAMENTOS.map(({ valor, rotulo, icone: Icone }) => {
                const marcado = pagamento === valor;
                return (
                  <button key={valor} type="button" aria-pressed={marcado} disabled={enviando} onClick={() => { setPagamento(valor); setRecebido(''); }}
                    className={`flex min-w-0 flex-col items-center gap-1 rounded-[11px] border px-1 py-2 text-[12px] font-semibold transition ${marcado ? 'border-garrafa bg-garrafa text-white shadow-botao' : 'border-borda-forte bg-white text-apoio hover:border-garrafa/40 hover:text-tinta'}`}>
                    <Icone size={17} />{rotulo}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="venda-desconto" className="text-[12.5px] font-semibold">Desconto</label>
              <div className="inline-flex rounded-[9px] bg-[#ECE8DF] p-0.5 text-[11.5px] font-semibold" role="group" aria-label="Tipo de desconto">
                <button type="button" aria-pressed={!descontoEmPct} onClick={() => { setDescontoEmPct(false); setDesconto(''); }} className={`rounded-[7px] px-2 py-0.5 ${!descontoEmPct ? 'bg-white text-tinta shadow-suave' : 'text-apoio'}`}>R$</button>
                <button type="button" aria-pressed={descontoEmPct} onClick={() => { setDescontoEmPct(true); setDesconto(''); }} className={`rounded-[7px] px-2 py-0.5 ${descontoEmPct ? 'bg-white text-tinta shadow-suave' : 'text-apoio'}`}><Percent size={11} className="inline" /></button>
              </div>
            </div>
            <input id="venda-desconto" className={`campo ${acimaDoLimite ? 'border-erro' : ''}`} inputMode="decimal" placeholder={descontoEmPct ? '0 %' : 'R$ 0,00'} value={desconto} disabled={enviando}
              aria-invalid={acimaDoLimite} aria-describedby={limitePct != null ? 'venda-desconto-limite' : undefined}
              onChange={(e) => setDesconto(e.target.value.replace(/[^\d.,]/g, ''))} />
            {limitePct != null && (
              <p id="venda-desconto-limite" className={`mt-1.5 text-xs ${acimaDoLimite ? 'font-semibold text-erro' : 'text-apoio'}`}>
                {limitePct === 0 ? 'Desconto só com o administrador.' : `Limite do operador: ${limitePct}%${subtotal > 0 ? ` (até ${reais(limiteCent)})` : ''}.`}
              </p>
            )}
          </div>

          {pagamento === 'DINHEIRO' && (
            <div>
              <label htmlFor="venda-recebido" className="rotulo">Valor recebido</label>
              <input id="venda-recebido" className="campo" inputMode="decimal" placeholder="Para calcular o troco" value={recebido} disabled={enviando}
                onChange={(e) => setRecebido(e.target.value.replace(/[^\d.,]/g, ''))} />
            </div>
          )}

          <div className="flex flex-col gap-1.5 border-t border-borda pt-4 text-sm">
            <div className="flex justify-between text-apoio"><span>Subtotal</span><span className="numero font-medium">{reais(subtotal)}</span></div>
            {descontoCent > 0 && Number.isFinite(descontoCent) && (
              <div className="flex justify-between text-sucesso"><span>Desconto</span><span className="numero font-medium">− {reais(descontoCent)}</span></div>
            )}
            <div className="mt-1 flex items-end justify-between">
              <span className="font-semibold">Total</span>
              <span className="numero text-[30px] leading-none">{reais(total)}</span>
            </div>
            {troco > 0 && <div className="mt-1 flex justify-between rounded-[10px] bg-mel-suave px-3 py-2 text-mel-texto"><span className="font-semibold">Troco</span><span className="numero">{reais(troco)}</span></div>}
          </div>

          <MensagemErro>{erro}</MensagemErro>

          <button type="submit" className="btn-acao h-12 w-full text-[14px]" disabled={enviando || !itens.length}>
            {enviando ? 'Registrando…' : <>Finalizar venda<ArrowRight size={17} /></>}
          </button>
          <p className="-mt-2 text-center text-[11.5px] text-apoio-claro">Ctrl + Enter finaliza · F2 ou / volta para a busca</p>
        </form>
      </div>

      <Confirmacao
        aberta={limpar}
        titulo="Cancelar esta venda?"
        descricao="Os itens adicionados serão descartados. Nada foi registrado ainda."
        rotuloConfirmar="Descartar itens"
        perigo
        onCancelar={() => setLimpar(false)}
        onConfirmar={recomecar}
      />
    </div>
  );
}
