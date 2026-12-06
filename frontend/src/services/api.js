/**
 * Cliente HTTP da API (Spring Boot). Todas as chamadas vão para /api, que o Vite
 * (em desenvolvimento) e o NGINX (em produção) repassam para o back-end.
 *
 * Quando a autenticação for ligada, o token JWT virá em cookie HttpOnly definido
 * pelo servidor: o front NUNCA lê nem guarda o token (DS-059: sem localStorage).
 *
 * Contrato de cada rota: docs/documentacao-tecnica/api-contrato.md
 */
const BASE = '/api';

const SEM_CONEXAO = 'Não foi possível conectar ao servidor. Verifique se a API está rodando e tente de novo.';

export class ErroApi extends Error {
  constructor(status, corpo) {
    super(corpo?.mensagem || (status >= 500 || status === 0 ? SEM_CONEXAO : 'Não foi possível concluir a operação.'));
    this.status = status;
    this.campos = corpo?.campos || {};
  }
}

async function requisitar(metodo, caminho, corpo) {
  let resp;
  try {
    resp = await fetch(BASE + caminho, {
      method: metodo,
      credentials: 'same-origin',
      headers: corpo ? { 'Content-Type': 'application/json' } : undefined,
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new ErroApi(0, null); // rede fora do ar / API desligada
  }
  if (resp.status === 204) return null;
  const tipo = resp.headers.get('content-type') || '';
  const dados = tipo.includes('application/json') ? await resp.json().catch(() => null) : null;
  if (!resp.ok) throw new ErroApi(resp.status, dados);
  return dados;
}

/** Monta "?a=1&b=2" ignorando valores vazios. */
export function consulta(parametros) {
  const q = new URLSearchParams();
  Object.entries(parametros).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') q.set(k, v); });
  const s = q.toString();
  return s ? `?${s}` : '';
}

export const api = {
  get: (c) => requisitar('GET', c),
  post: (c, corpo) => requisitar('POST', c, corpo),
  put: (c, corpo) => requisitar('PUT', c, corpo),
  patch: (c, corpo) => requisitar('PATCH', c, corpo),
  excluir: (c) => requisitar('DELETE', c),
};
