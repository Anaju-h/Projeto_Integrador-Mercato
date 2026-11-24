import { useEffect, useMemo, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';
import Campo from '../../components/ui/Campo.jsx';
import Chips from '../../components/ui/Chips.jsx';
import Gaveta from '../../components/ui/Gaveta.jsx';
import MensagemErro from '../../components/ui/MensagemErro.jsx';
import { useAviso } from '../../contexts/AvisoContext.jsx';
import { useApi } from '../../hooks.js';
import { api } from '../../services/api.js';
import { formatarDataHoraCurta } from '../../utils/formatadores.js';

const MOTIVOS = {
  ENTRADA: ['Compra de fornecedor', 'Devolução de cliente', 'Ajuste de inventário'],
  SAIDA: ['Perda ou avaria', 'Vencimento', 'Consumo interno', 'Ajuste de inventário'],
};

/** Entrada e saída manual de estoque (POST /estoque/movimentacoes). Vendas baixam o estoque sozinhas. */
export default function MovimentarEstoque({ aberto, produtoInicial, produtos, onFechar, onSalvo }) {
  const avisar = useAviso();
  const fisicos = useMemo(() => produtos.filter((p) => p.tipo === 'FISICO'), [produtos]);
  const [produtoId, setProdutoId] = useState('');
  const [tipo, setTipo] = useState('ENTRADA');
  const [quantidade, setQuantidade] = useState('');
  const [motivo, setMotivo] = useState('');
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);
  const historico = useApi(aberto && produtoId ? `/produtos/${produtoId}/movimentacoes` : null);

  useEffect(() => {
    if (!aberto) return;
    setProdutoId(produtoInicial ? String(produtoInicial.id) : '');
    setTipo('ENTRADA');
    setQuantidade('');
    setMotivo('');
    setErros({});
    setErroGeral('');
  }, [aberto, produtoInicial]);

  const produto = fisicos.find((p) => String(p.id) === produtoId);
  const qtd = Number(quantidade) || 0;
  const resultado = produto ? produto.estoqueAtual + (tipo === 'ENTRADA' ? qtd : -qtd) : null;

  const salvar = async (e) => {
    e.preventDefault();
    const encontrados = {};
    if (!produtoId) encontrados.produtoId = 'Escolha o produto.';
    if (!Number.isInteger(qtd) || qtd <= 0) encontrados.quantidade = 'Informe uma quantidade inteira maior que zero.';
    else if (tipo === 'SAIDA' && produto && qtd > produto.estoqueAtual) encontrados.quantidade = `Só há ${produto.estoqueAtual} em estoque.`;
    if (!motivo.trim()) encontrados.motivo = 'Informe o motivo.';
    setErros(encontrados);
    if (Object.keys(encontrados).length) return;
    setSalvando(true);
    setErroGeral('');
    try {
      await api.post('/estoque/movimentacoes', { produtoId: Number(produtoId), tipo, quantidade: qtd, motivo: motivo.trim() });
      avisar(tipo === 'ENTRADA' ? 'Entrada registrada' : 'Saída registrada', { detalhe: `${produto.descricao}: ${qtd} un.` });
      onSalvo();
    } catch (err) {
      setErros(err.campos || {});
      setErroGeral(err.message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Gaveta
      aberta={aberto}
      onFechar={onFechar}
      titulo="Movimentar estoque"
      subtitulo="Compras, perdas e ajustes. As vendas baixam o estoque automaticamente."
      rodape={(
        <div className="flex gap-2">
          <button type="submit" form="form-movimentacao" className="btn flex-1" disabled={salvando}>{salvando ? 'Registrando…' : tipo === 'ENTRADA' ? 'Registrar entrada' : 'Registrar saída'}</button>
          <button type="button" className="btn-contorno" onClick={onFechar}>Cancelar</button>
        </div>
      )}
    >
      <form id="form-movimentacao" onSubmit={salvar} noValidate className="flex flex-col gap-4">
        <MensagemErro>{erroGeral}</MensagemErro>
        <Campo id="mov-produto" rotulo="Produto" obrigatorio erro={erros.produtoId}>
          <select id="mov-produto" className={`campo ${erros.produtoId ? 'border-erro' : ''}`} value={produtoId} onChange={(e) => setProdutoId(e.target.value)}>
            <option value="">Selecione…</option>
            {fisicos.map((p) => <option key={p.id} value={p.id}>{p.descricao} (atual: {p.estoqueAtual})</option>)}
          </select>
        </Campo>
        <div>
          <span className="rotulo">Tipo</span>
          <Chips rotulo="Tipo de movimentação" valor={tipo} onChange={(t) => { setTipo(t); setMotivo(''); }}
            opcoes={[{ valor: 'ENTRADA', rotulo: 'Entrada', icone: ArrowDownToLine }, { valor: 'SAIDA', rotulo: 'Saída', icone: ArrowUpFromLine }]} />
        </div>
        <Campo id="mov-quantidade" rotulo="Quantidade" obrigatorio erro={erros.quantidade} type="number" inputMode="numeric" min="1" step="1" value={quantidade} onChange={(e) => setQuantidade(e.target.value)} />
        <div>
          <Campo id="mov-motivo" rotulo="Motivo" obrigatorio erro={erros.motivo} value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={120} placeholder="Descreva ou escolha abaixo" />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {MOTIVOS[tipo].map((m) => (
              <button key={m} type="button" onClick={() => setMotivo(m)} className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${motivo === m ? 'border-garrafa bg-garrafa-suave text-garrafa' : 'border-borda-forte text-apoio hover:text-tinta'}`}>{m}</button>
            ))}
          </div>
        </div>
        {produto && qtd > 0 && (
          <div className={`flex items-center justify-between rounded-[12px] p-3 text-sm ${resultado < 0 ? 'bg-erro-suave text-erro' : 'bg-fundo'}`}>
            <span className="text-apoio">Estoque após a movimentação</span>
            <span className="numero">{produto.estoqueAtual} → {resultado}</span>
          </div>
        )}
        {produto && (
          <div>
            <p className="eyebrow mt-2">Últimas movimentações</p>
            {historico.carregando && <div className="h-16 animate-pulse rounded-[12px] bg-fundo" />}
            {historico.erro && <p className="text-xs text-apoio">Histórico indisponível no momento.</p>}
            {historico.dados?.length === 0 && <p className="text-xs text-apoio">Nenhuma movimentação ainda.</p>}
            <ul className="divide-y divide-borda">
              {historico.dados?.slice(0, 6).map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 py-2 text-[13px]">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{m.motivo}</p>
                    <p className="text-xs text-apoio-claro">{formatarDataHoraCurta(m.criadoEm)}{m.usuario ? ` · ${m.usuario}` : ''}</p>
                  </div>
                  <span className={`numero ${m.tipo === 'ENTRADA' ? 'text-sucesso' : 'text-erro'}`}>{m.tipo === 'ENTRADA' ? '+' : '−'}{m.quantidade}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </form>
    </Gaveta>
  );
}
