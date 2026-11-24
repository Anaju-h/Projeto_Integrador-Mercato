import { useEffect, useState } from 'react';
import CabecalhoPagina from '../components/ui/CabecalhoPagina.jsx';
import CampoBusca from '../components/ui/CampoBusca.jsx';
import MensagemErro from '../components/ui/MensagemErro.jsx';
import { api, consulta } from '../services/api.js';
import { formatarMoeda, formatarNumero } from '../utils/formatadores.js';

export default function NovaVenda() {
  const [busca, setBusca] = useState('');
  const [resultado, setResultado] = useState(null);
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

  return (
    <>
      <CabecalhoPagina eyebrow="Operação · Caixa" titulo="Nova venda" />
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
                  <p className="numero">{formatarMoeda(produto.precoVenda)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
