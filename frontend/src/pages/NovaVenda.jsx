import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import CabecalhoPagina from '../components/ui/CabecalhoPagina.jsx';
import Campo from '../components/ui/Campo.jsx';
import CampoBusca from '../components/ui/CampoBusca.jsx';
import MensagemErro from '../components/ui/MensagemErro.jsx';
import { useAviso } from '../contexts/AvisoContext.jsx';
import { useApi } from '../hooks.js';
import { api, consulta } from '../services/api.js';
import { FORMAS_PAGAMENTO, formatarMoeda, formatarNumero } from '../utils/formatadores.js';

export default function NovaVenda() {
  const [busca, setBusca] = useState('');
  const [resultado, setResultado] = useState(null);
  const [itens, setItens] = useState([]);
  const [clienteId, setClienteId] = useState('');
  const [pagamento, setPagamento] = useState('PIX');
  const [desconto, setDesconto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const clientes = useApi('/clientes');
  const navegar = useNavigate();
  const avisar = useAviso();
  const prefixo = busca.trim();

  useEffect(() => {
    if (!prefixo) return undefined;

    let ativa = true;
    const espera = setTimeout(() => {
      api.get(`/produtos/busca${consulta({ prefixo })}`)
        .then((produtos) => { if (ativa) setResultado({ prefixo, produtos }); })
        .catch((erro) => { if (ativa) setResultado({ prefixo, erro: erro.message }); });
    }, 250);

    return () => {
      ativa = false;
      clearTimeout(espera);
    };
  }, [prefixo]);

  const atual = resultado?.prefixo === prefixo ? resultado : null;
  const subtotal = itens.reduce((soma, item) => soma + Math.round(item.precoVenda * 100) * Number(item.quantidade), 0);
  const descontoCentavos = Math.round(Number(desconto) * 100);

  const adicionar = (produto) => {
    setErro('');
    setItens((lista) => {
      const existente = lista.find((item) => item.id === produto.id);
      if (!existente) return [...lista, { ...produto, quantidade: 1 }];
      return lista.map((item) => item.id === produto.id ? { ...item, quantidade: Number(item.quantidade) + 1 } : item);
    });
  };

  const finalizar = async (evento) => {
    evento.preventDefault();
    if (enviando) return;
    setErro('');
    if (!itens.length) { setErro('Adicione pelo menos um item à venda.'); return; }
    if (pagamento === 'FIADO' && !clienteId) { setErro('Selecione um cliente para a venda fiada.'); return; }
    if (itens.some((item) => !Number.isInteger(Number(item.quantidade)) || Number(item.quantidade) < 1)) {
      setErro('Informe uma quantidade inteira maior que zero para cada item.');
      return;
    }
    if (!Number.isFinite(descontoCentavos) || descontoCentavos < 0 || descontoCentavos > subtotal) {
      setErro('Informe um desconto entre zero e o subtotal da venda.');
      return;
    }
    setEnviando(true);
    try {
      const venda = await api.post('/vendas', {
        clienteId: clienteId ? Number(clienteId) : null,
        formaPagamento: pagamento,
        desconto: descontoCentavos / 100,
        itens: itens.map((item) => ({ produtoId: item.id, quantidade: Number(item.quantidade) })),
      });
      avisar('Venda registrada', { detalhe: `Venda #${venda.id} · ${formatarMoeda(venda.total)}` });
      navegar(`/vendas?venda=${venda.id}`, { replace: true });
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <CabecalhoPagina eyebrow="Operação · Caixa" titulo="Nova venda">
        <Link className="btn-contorno" to="/vendas">Voltar para vendas</Link>
      </CabecalhoPagina>
      <section className="card space-y-4" aria-label="Catálogo de produtos e serviços">
        <CampoBusca id="busca-item-venda" valor={busca} onChange={setBusca}
          placeholder="Digite o início do nome do produto ou serviço" className="w-full sm:max-w-md" />
        <div aria-live="polite">
          {prefixo && !atual && <p className="text-apoio">Buscando…</p>}
          {atual?.erro && <MensagemErro>{atual.erro}</MensagemErro>}
          {atual?.produtos?.length === 0 && <p className="text-apoio">Nenhum item encontrado.</p>}
          {atual?.produtos?.length > 0 && (
            <ul className="divide-y divide-borda">
              {atual.produtos.map((produto) => (
                <li key={produto.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-semibold">{produto.descricao}</p>
                    <p className="text-xs text-apoio">{produto.codigo} · {produto.tipo === 'SERVICO'
                      ? 'Serviço' : `${formatarNumero(produto.estoqueAtual)} em estoque`}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="numero">{formatarMoeda(produto.precoVenda)}</p>
                    <button type="button" className="btn-contorno" onClick={() => adicionar(produto)}
                      disabled={enviando || (produto.tipo === 'FISICO' && produto.estoqueAtual === 0)}
                      aria-label={`Adicionar ${produto.descricao}`}><Plus size={16} />Adicionar</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <form className="card space-y-4" onSubmit={finalizar}>
        <h2 className="text-lg font-semibold">Itens da venda</h2>
        {itens.length === 0 && <p className="text-apoio">Nenhum item adicionado.</p>}
        <ul className="divide-y divide-borda">
          {itens.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{item.descricao}</p>
                <p className="text-xs text-apoio">{formatarMoeda(item.precoVenda)} por unidade</p>
              </div>
              <input className="campo w-24" type="number" inputMode="numeric" min="1" step="1" required
                aria-label={`Quantidade de ${item.descricao}`} disabled={enviando} value={item.quantidade}
                onChange={(e) => setItens((lista) => lista.map((i) => i.id === item.id ? { ...i, quantidade: e.target.value } : i))} />
              <button type="button" className="btn-contorno" disabled={enviando}
                aria-label={`Remover ${item.descricao}`} onClick={() => setItens((lista) => lista.filter((i) => i.id !== item.id))}>
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
        <div className="grid gap-4 sm:grid-cols-3">
          <Campo id="venda-cliente" rotulo="Cliente" erro={clientes.erro} obrigatorio={pagamento === 'FIADO'}>
            <select id="venda-cliente" className="campo" value={clienteId} disabled={enviando || clientes.carregando}
              onChange={(e) => setClienteId(e.target.value)}>
              <option value="">Cliente avulso</option>
              {clientes.dados?.map((cliente) => <option key={cliente.id} value={cliente.id}>{cliente.nome}</option>)}
            </select>
          </Campo>
          <Campo id="venda-pagamento" rotulo="Forma de pagamento" obrigatorio>
            <select id="venda-pagamento" className="campo" disabled={enviando} value={pagamento} onChange={(e) => setPagamento(e.target.value)}>
              {Object.entries(FORMAS_PAGAMENTO).map(([valor, rotulo]) => <option key={valor} value={valor}>{rotulo}</option>)}
            </select>
          </Campo>
          <Campo id="venda-desconto" rotulo="Desconto (R$)" type="number" min="0" step="0.01" inputMode="decimal"
            value={desconto} disabled={enviando} onChange={(e) => setDesconto(e.target.value)} />
        </div>
        <MensagemErro>{erro}</MensagemErro>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-borda pt-4">
          <div>
            <p className="text-sm text-apoio">Subtotal {formatarMoeda(subtotal / 100)}</p>
            <p className="numero text-lg">Total {formatarMoeda(Math.max(0, subtotal - descontoCentavos) / 100)}</p>
          </div>
          <button type="submit" className="btn-acao" disabled={enviando || !itens.length}>
            {enviando ? 'Registrando…' : 'Finalizar venda'}
          </button>
        </div>
      </form>
    </>
  );
}
