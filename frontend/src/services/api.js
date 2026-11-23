/**
 * Cliente HTTP da API. O token JWT fica em cookie HttpOnly definido pelo servidor:
 * o front NUNCA lê nem guarda o token (DS-059: sem localStorage/sessionStorage).
 */
const BASE = '/api';

export class ErroApi extends Error {
  constructor(status, corpo) {
    super(corpo?.mensagem || 'Não foi possível concluir a operação.');
    this.status = status;
    this.campos = corpo?.campos || {};
  }
}

async function requisitar(metodo, caminho, corpo) {
  const resp = await fetch(BASE + caminho, {
    method: metodo,
    credentials: 'same-origin',
    headers: corpo ? { 'Content-Type': 'application/json' } : undefined,
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  if (resp.status === 204) return null;
  const dados = await resp.json().catch(() => null);
  if (!resp.ok) throw new ErroApi(resp.status, dados);
  return dados;
}

export const api = {
  get: (c) => requisitar('GET', c),
  post: (c, corpo) => requisitar('POST', c, corpo),
  put: (c, corpo) => requisitar('PUT', c, corpo),
  patch: (c, corpo) => requisitar('PATCH', c, corpo),
};
