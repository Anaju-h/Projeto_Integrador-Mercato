/**
 * "Back-end de mentira" para desenvolver o front sem a API.
 * Mesmas rotas e formatos de resposta que a API real vai ter (ver backend/README.md).
 * Ligado automaticamente no yarn dev; desligue com VITE_USAR_MOCK=false.
 */
import * as db from './dados.js';

let sessao = null;
let vendas = null; // geradas na primeira consulta e mantidas em memória (cancelar altera) // em memória: recarregar a página desloga (igual a um cookie expirado)

const atraso = () => new Promise((r) => setTimeout(r, 250));
const ok = (dados) => ({ status: 200, dados });
const erro = (status, mensagem) => ({ status, dados: { status, mensagem } });
const listaVendas = () => { if (!vendas) vendas = db.gerarVendas(); return vendas; };
const mesmoDia = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const semSenha = ({ senha, ...u }) => u;

function exigirAdmin() {
  if (!sessao) return erro(401, 'Sua sessão expirou. Entre novamente.');
  if (sessao.perfil !== 'ADMINISTRADOR') return erro(403, 'Seu perfil não tem permissão para esta ação.');
  return null;
}

const rotas = {
  'POST /auth/login': (_, corpo) => {
    const u = db.usuarios.find((x) => x.email === corpo?.email?.trim().toLowerCase() && x.senha === corpo?.senha && x.ativo);
    if (!u) return erro(401, 'E-mail ou senha incorretos.');
    sessao = semSenha(u);
    return ok(sessao);
  },
  'POST /auth/logout': () => { sessao = null; return ok(null); },
  'GET /auth/me': () => (sessao ? ok(sessao) : erro(401, 'Sem sessão')),

  'GET /painel': () => {
    const bloqueio = exigirAdmin();
    if (bloqueio) return bloqueio;
    const abaixo = db.produtos.filter((p) => p.tipo === 'FISICO' && p.estoqueAtual <= p.estoqueMinimo);
    return ok({
      faturamento: 38740, faturamentoVariacao: 11, despesas: 22150, lancamentosDespesa: 28,
      vendas: 452, vendasVariacao: 6, ticketMedio: 85.71,
      serieDiaria: db.serieDiaria(),
      maisVendidos: db.maisVendidos,
      abaixoDoMinimo: abaixo.map(({ id, descricao, estoqueAtual, estoqueMinimo }) => ({ id, descricao, estoqueAtual, estoqueMinimo })),
    });
  },

  'GET /vendas': (caminho) => {
    if (!sessao) return erro(401, 'Sem sessão');
    const q = new URLSearchParams(caminho.split('?')[1] || '');
    const status = q.get('status');
    const busca = (q.get('busca') || '').trim().toLowerCase();
    const data = q.get('data');
    const pagina = Math.max(Number(q.get('pagina')) || 1, 1);
    const porPagina = 10;
    const todas = listaVendas();
    const filtradas = todas.filter((v) => (!status || v.status === status)
      && (!data || v.dataHora.slice(0, 10) === data || mesmoDia(new Date(v.dataHora), new Date(`${data}T12:00:00`)))
      && (!busca || String(v.id).includes(busca) || (v.cliente || 'cliente avulso').toLowerCase().includes(busca)));
    const hoje = new Date();
    const semana = new Date(hoje); semana.setDate(hoje.getDate() - 6); semana.setHours(0, 0, 0, 0);
    const validas = todas.filter((v) => v.status !== 'CANCELADA');
    const soma = (lista) => +lista.reduce((s, v) => s + v.total, 0).toFixed(2);
    const deHoje = validas.filter((v) => mesmoDia(new Date(v.dataHora), hoje));
    const daSemana = validas.filter((v) => new Date(v.dataHora) >= semana);
    const aReceber = todas.filter((v) => v.status === 'A_RECEBER');
    return ok({
      itens: filtradas.slice((pagina - 1) * porPagina, pagina * porPagina).map(({ itens, ...v }) => ({ ...v, quantidadeItens: itens.reduce((s, i) => s + i.quantidade, 0) })),
      total: filtradas.length,
      pagina,
      paginas: Math.max(Math.ceil(filtradas.length / porPagina), 1),
      totalFiltrado: soma(filtradas.filter((v) => v.status !== 'CANCELADA')),
      resumo: {
        hoje: { valor: soma(deHoje), quantidade: deHoje.length },
        semana: { valor: soma(daSemana), quantidade: daSemana.length },
        aReceber: { valor: soma(aReceber), quantidade: aReceber.length },
        canceladas: { quantidade: todas.filter((v) => v.status === 'CANCELADA' && new Date(v.dataHora) >= semana).length },
      },
    });
  },

  'GET /alertas': () => (sessao ? ok(db.alertas.filter((a) => a.status !== 'RESOLVIDO')) : erro(401, 'Sem sessão')),
};

/** Rotas com parâmetro (ex.: /vendas/2153). */
const rotasComParametro = [
  [/^GET \/vendas\/(\d+)$/, (id) => {
    if (!sessao) return erro(401, 'Sem sessão');
    const venda = listaVendas().find((v) => v.id === Number(id));
    return venda ? ok(venda) : erro(404, `Venda #${id} não encontrada.`);
  }],
  [/^POST \/vendas\/(\d+)\/cancelar$/, (id) => {
    const bloqueio = exigirAdmin();
    if (bloqueio) return bloqueio;
    const venda = listaVendas().find((v) => v.id === Number(id));
    if (!venda) return erro(404, `Venda #${id} não encontrada.`);
    if (venda.status === 'CANCELADA') return erro(422, 'Esta venda já está cancelada.');
    venda.status = 'CANCELADA';
    return ok(venda);
  }],
];

export async function responderMock(metodo, caminho, corpo) {
  await atraso();
  const [rota] = caminho.split('?');
  const chave = `${metodo} ${rota}`;
  if (rotas[chave]) return rotas[chave](caminho, corpo);
  for (const [padrao, tratar] of rotasComParametro) {
    const achou = chave.match(padrao);
    if (achou) return tratar(...achou.slice(1), corpo);
  }
  return erro(404, `Rota de exemplo não implementada: ${chave}`);
}
