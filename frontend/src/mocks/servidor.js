/**
 * "Back-end de mentira" para desenvolver o front sem a API.
 * Mesmas rotas e formatos de resposta que a API real vai ter (ver backend/README.md).
 * Ligado automaticamente no yarn dev; desligue com VITE_USAR_MOCK=false.
 */
import * as db from './dados.js';

let sessao = null; // em memória: recarregar a página desloga (igual a um cookie expirado)

const atraso = () => new Promise((r) => setTimeout(r, 250));
const ok = (dados) => ({ status: 200, dados });
const erro = (status, mensagem) => ({ status, dados: { status, mensagem } });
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

  'GET /alertas': () => (sessao ? ok(db.alertas.filter((a) => a.status !== 'RESOLVIDO')) : erro(401, 'Sem sessão')),
};

export async function responderMock(metodo, caminho, corpo) {
  await atraso();
  const [rota] = caminho.split('?');
  const tratar = rotas[`${metodo} ${rota}`] || (() => erro(404, `Rota de exemplo não implementada: ${metodo} ${rota}`));
  return tratar(caminho, corpo);
}
